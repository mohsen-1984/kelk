/**
 * KelkIdb — the browser's IndexedDB for what is too large for localStorage (3.7): the pictures of the text (one Blob a
 * picture, under its name) and the pages OCR read in a file (by the file's SHA-256, so the same file opened again is
 * not read again). Loaded on first use (Kelk.libs.need('idbstore')): a picture saved, pictures kept from before, OCR.
 * Works from file:// in Chrome, Edge and Firefox (tests/storage-check.html, checked by the owner 2026-11-30); where it
 * does not open, every call rejects and Kelk keeps 3.6's way (localStorage, and the report's one-line notice).
 *
 *   KelkIdb.images()                → { name: data URI } every picture kept
 *   KelkIdb.putImages(changes)      changes: { name: data URI | null } — written in one transaction (null deletes);
 *                                   → true once every write is read back the same (size and type)
 *   KelkIdb.clearImages()
 *   KelkIdb.ocr(key)                → [[page, result], …] the pages OCR read in that file, or null
 *   KelkIdb.putOcr(key, entries)    keeps the newest K.config.ocrKeepFiles files, the oldest dropped
 *   KelkIdb.sha256(bytes)           → hex
 * Kelk.images' side (scripts/images.js):
 *   KelkIdb.loadImages(sure)        → { name: data URI } when the pictures are kept here (Kelk.store.imagesIn() 'idb', or
 *                                   sure: another tab wrote them), else null; remembers them as kept
 *   KelkIdb.keepImages(map)         the text's pictures written as changes against what is kept, read back; the first
 *                                   time, Kelk.store's flag set and 3.6's localStorage copy removed — only once every
 *                                   picture of it the map still has is stored the same; → true, false (refused, the
 *                                   pictures already here) or null (IndexedDB failed before they moved: localStorage)
 *   KelkIdb.forget()                what is kept forgotten: the next keepImages writes every picture (the storage cleared)
 * Kelk.importer's side (scripts/importer.js), a file's OCR pages across sessions:
 *   KelkIdb.ocrInto(st, bytes, version)  the pages kept for that file (its SHA-256, the importer's version) into its
 *                                   state (st.cache, st.read); st.key set
 *   KelkIdb.ocrSave(st)             its pages written back
 */
(function () {
    'use strict';
    const DB = 'kelk', VERSION = 1, IMG = 'images', OCR = 'ocr';
    let opened = null;

    function req(r) { return new Promise(function (ok, no) { r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
    function done(tx) { return new Promise(function (ok, no) { tx.oncomplete = function () { ok(); }; tx.onerror = tx.onabort = function () { no(tx.error || new Error('aborted')); }; }); }

    function open() {
        if (!opened) {
            opened = new Promise(function (ok, no) {
                if (!window.indexedDB) { no(new Error('no IndexedDB')); return; }
                let r;
                try { r = indexedDB.open(DB, VERSION); } catch (e) { no(e); return; }
                r.onupgradeneeded = function () {
                    const db = r.result;
                    if (!db.objectStoreNames.contains(IMG)) db.createObjectStore(IMG);
                    if (!db.objectStoreNames.contains(OCR)) db.createObjectStore(OCR);
                };
                r.onsuccess = function () { ok(r.result); };
                r.onerror = function () { no(r.error); };
                r.onblocked = function () { no(new Error('blocked')); };
            });
            opened.catch(function () { opened = null; });
        }
        return opened;
    }

    // a data URI ↔ a Blob: kept as bytes (a third smaller than base64), given back as the data URI the page uses
    function blobOf(uri) {
        const m = /^data:([^;,]*)(;base64)?,(.*)$/s.exec(String(uri));
        if (!m) return new Blob([String(uri)], { type: 'text/plain' });
        if (!m[2]) return new Blob([decodeURIComponent(m[3])], { type: m[1] || 'text/plain' });
        const bin = atob(m[3]), u = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        return new Blob([u], { type: m[1] || 'application/octet-stream' });
    }
    function uriOf(blob) {
        return new Promise(function (ok, no) {
            const f = new FileReader();
            f.onload = function () { ok(f.result); };
            f.onerror = function () { no(f.error); };
            f.readAsDataURL(blob);
        });
    }

    async function images() {
        const db = await open(), st = db.transaction(IMG, 'readonly').objectStore(IMG);
        const keys = req(st.getAllKeys()), vals = req(st.getAll());
        const ks = await keys, vs = await vals, out = {};
        for (let i = 0; i < ks.length; i++) if (vs[i] instanceof Blob) out[ks[i]] = await uriOf(vs[i]);
        return out;
    }

    async function putImages(changes) {
        const db = await open(), names = Object.keys(changes || {});
        if (!names.length) return true;
        const want = {};
        const tx = db.transaction(IMG, 'readwrite'), st = tx.objectStore(IMG);
        names.forEach(function (n) {
            if (changes[n] == null) st.delete(n);
            else { const b = blobOf(changes[n]); want[n] = b; st.put(b, n); }
        });
        await done(tx);
        // read back: the same size and type, or the write did not go through
        const rd = db.transaction(IMG, 'readonly').objectStore(IMG);
        const got = await Promise.all(names.map(function (n) { return req(rd.get(n)); }));
        return names.every(function (n, i) {
            if (!want[n]) return got[i] === undefined;
            return got[i] instanceof Blob && got[i].size === want[n].size && got[i].type === want[n].type;
        });
    }

    async function clearImages() {
        const db = await open(), tx = db.transaction(IMG, 'readwrite');
        tx.objectStore(IMG).clear();
        await done(tx);
    }

    async function ocr(key) {
        const db = await open(), v = await req(db.transaction(OCR, 'readonly').objectStore(OCR).get(key));
        return v && Array.isArray(v.pages) ? v.pages : null;
    }

    async function putOcr(key, entries) {
        const db = await open(), keep = Math.max(1, +((window.Kelk && Kelk.config && Kelk.config.ocrKeepFiles) || 20));
        const tx = db.transaction(OCR, 'readwrite'), st = tx.objectStore(OCR);
        st.put({ at: Date.now(), pages: entries }, key);
        await done(tx);
        // the oldest files go past `keep`
        const rd = db.transaction(OCR, 'readonly').objectStore(OCR);
        const ks = await req(rd.getAllKeys()), vs = await req(rd.getAll());
        if (ks.length <= keep) return;
        const old = ks.map(function (k, i) { return [k, (vs[i] && vs[i].at) || 0]; }).sort(function (a, b) { return a[1] - b[1]; }).slice(0, ks.length - keep);
        const del = db.transaction(OCR, 'readwrite');
        old.forEach(function (o) { del.objectStore(OCR).delete(o[0]); });
        await done(del);
    }

    async function sha256(bytes) {
        const d = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
        return Array.prototype.map.call(d, function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join('');
    }

    // ---- Kelk.images (3.7) -------------------------------------------------------------------------------------------
    let kept = {};
    async function loadImages(sure) {
        const K = window.Kelk;
        if (!sure && K.store.imagesIn() !== 'idb') return null;
        const got = await images();
        kept = Object.assign({}, got);
        return got;
    }
    async function keepImages(snap) {
        const K = window.Kelk, where = K.store.imagesIn(), legacy = K.store.images(), changes = {};
        Object.keys(snap).forEach(function (k) { if (kept[k] !== snap[k]) changes[k] = snap[k]; });
        Object.keys(kept).forEach(function (k) { if (!(k in snap)) changes[k] = null; });
        if (!Object.keys(changes).length && where === 'idb' && !Object.keys(legacy).length) return true;
        // (a failure before the pictures have moved — the open refused, as in Firefox's private windows; a write aborted,
        // a quota error mid-move; a read-back that differs — is null: localStorage as in 3.6, its copy untouched. Once
        // they are here, false: not kept, and the import report's one line says so)
        let ok = false;
        try { await open(); ok = await putImages(changes); } catch (e) { ok = false; }
        if (!ok) return where === 'idb' ? false : null;
        kept = Object.assign({}, snap);
        if (where !== 'idb') K.store.setImagesIn('idb');
        if (Object.keys(legacy).length && Object.keys(legacy).every(function (k) { return !(k in snap) || kept[k] === legacy[k]; })) K.store.saveImages(null);
        if (Object.keys(changes).length) K.store.touchImages();
        return true;
    }

    // ---- Kelk.importer: a file's OCR pages (3.7) ------------------------------------------------------------------
    async function ocrInto(st, bytes, version) {
        if (st.key !== undefined) return;
        st.key = null;
        try {
            st.key = (await sha256(bytes)) + ':' + version;
            (await ocr(st.key) || []).forEach(function (e) {
                if (!st.cache.has(e[0])) st.cache.set(e[0], e[1]);
                if (st.read.indexOf(e[0]) < 0) st.read.push(e[0]);
            });
        } catch (e) { /* not kept: read again */ }
    }
    function ocrSave(st) {
        if (!st.key || !st.cache.size) return Promise.resolve();
        return putOcr(st.key, Array.from(st.cache.entries())).catch(function () { /* not kept */ });
    }

    window.KelkIdb = {
        loadImages: loadImages, keepImages: keepImages, forget: function () { kept = {}; }, ocrInto: ocrInto, ocrSave: ocrSave, open: open, images: images, putImages: putImages, clearImages: clearImages, ocr: ocr, putOcr: putOcr, sha256: sha256, blobOf: blobOf };
})();
