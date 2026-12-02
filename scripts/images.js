/**
 * Kelk.images — images added to the text (dropped or pasted into the editor),
 * referenced in Markdown by a short name: ![alt](name). "logo" is the uploaded
 * logo (localStorage). The preview shows them by swapping the name for the data
 * URI, so the exports receive real images.
 * Kept (3.7) in the browser's IndexedDB, one Blob a picture (scripts/idbstore.js,
 * loaded on first use): only what changed is written, and read back. 3.6's copy in
 * localStorage moves there the first time — removed only once every picture is
 * stored and read back the same; any failure keeps it. Where IndexedDB does not
 * open, localStorage as before (and the import report's one line when it refuses).
 */
(function (K) {
    'use strict';

    let map = {};
    let held = 0, dirty = false;      // hold() … flush(): images stored once for a batch
    let stored = true;                // the last write to the browser's storage went through (stored(): the import's report says so, 3.6)
    let chain = Promise.resolve(true); // the writes, one after another (settled(): the last one's outcome)
    // where they are kept (3.7): IndexedDB (scripts/idbstore.js keepImages: only what changed, read back); where it does
    // not open, localStorage as in 3.6 — unless they were in IndexedDB before (not split between the two)
    const save = function (m) {
        const snap = Object.assign({}, m), idb = K.store.imagesIn() === 'idb';
        chain = chain.then(function () {
            if (!idb && !Object.keys(snap).length && !Object.keys(K.store.images()).length) return true;
            return K.libs.need('idbstore').then(function (db) { return db.keepImages(snap); }, function () { return null; })
                .then(function (ok) { return ok !== null ? ok : !idb && !!K.store.saveImages(snap); });
        }).then(function (ok) { stored = !!ok; return stored; }, function () { stored = false; return false; });
        return chain;
    };
    const warn = function (p) { p.then(function (ok) { if (!ok) K.ui.toast(K.i18n.t('imagesSession'), 'warn'); }); };
    // the pictures in IndexedDB merged into the map: those added since the page opened win
    const merge = function (base, got) {
        const now = map;
        map = Object.assign({}, base, got);
        Object.keys(now).forEach(function (k) { if (now[k] !== base[k]) map[k] = now[k]; });
    };

    function slug(fileName) {
        return String(fileName || '').replace(/\.[^.]+$/, '').normalize('NFC')
            .replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'image';
    }

    function readUri(file) {
        return new Promise(function (resolve, reject) {
            const r = new FileReader();
            r.onload = function () { resolve(r.result); };
            r.onerror = function () { reject(r.error); };
            r.readAsDataURL(file);
        });
    }

    K.images = {
        /**
         * The pictures kept: 3.6's localStorage copy at once (shown with the first render), those in IndexedDB as soon
         * as it answers (the preview drawn again); a localStorage copy then moves to IndexedDB (3.7). → a promise
         */
        init: function () {
            const legacy = K.store.images();
            map = Object.assign({}, legacy);
            if (K.store.imagesIn() !== 'idb' && !Object.keys(legacy).length) return (this.ready = Promise.resolve());
            return this.ready = K.libs.need('idbstore').then(function (db) { return db.loadImages(); }).then(function (got) {
                if (got) { merge(legacy, got); if (K.preview) K.preview.render(); }
            }, function () { /* localStorage only */ }).then(function () { if (Object.keys(legacy).length) return save(map); });
        },

        /**
         * Another tab stored its images (Kelk.sync): take its map, so this tab's next save does not drop
         * them; an image this tab could only keep in memory (storage full) stays while its text names it.
         */
        reload: async function (fromIdb) {
            let stored = K.store.images();
            if (fromIdb || K.store.imagesIn() === 'idb') {
                try { stored = await (await K.libs.need('idbstore')).loadImages(true) || {}; } catch (e) { return; }
            }
            const text = K.editor.value();
            Object.keys(map).forEach(function (k) {
                if (!(k in stored) && (text.indexOf('(' + k) >= 0 || text.indexOf('(' + encodeURI(k)) >= 0)) stored[k] = map[k];
            });
            map = stored;
        },

        /** the storage was cleared (another tab, the browser's site data): every picture written again (3.7) */
        saveAll: function () { if (window.KelkIdb) window.KelkIdb.forget(); return save(map); },

        /** the last write's outcome, once it is done: → true when the pictures are kept */
        settled: function () { return chain; },

        get: function (name) { return name === 'logo' ? K.store.logo() : map[name]; },

        all: function () { return Object.assign({}, map); },

        isImage: function (file) { return !!file && /^image\//.test(file.type); },

        /**
         * Register a File; resolves to its name. o.anySize: no size limit — a picture of a document being imported (the
         * file itself passed Settings → App's limit), not one dropped or pasted on its own.
         */
        add: async function (file, o) {
            if (!(o && o.anySize) && file.size > K.config.maxImageMB * 1024 * 1024) throw new Error(K.i18n.t('tooLarge', K.config.maxImageMB));
            const uri = await readUri(file);
            let name = slug(file.name), n = 2;
            const base = name;
            while (name === 'logo' || (map[name] && map[name] !== uri)) name = base + '-' + n++;
            map[name] = uri;
            if (held) dirty = true;                 // an import adding many pictures: stored once, at flush()
            else warn(save(map));
            return name;
        },

        /**
         * Register an image under a name the text already uses (a zip's «images/a.png»): that name, or the
         * same with -2, -3 … when another picture holds it. Resolves to the name.
         */
        addAs: async function (name, file) {
            if (file.size > K.config.maxImageMB * 1024 * 1024) throw new Error(K.i18n.t('tooLarge', K.config.maxImageMB) + ': ' + name);
            return this.addUri(name, await readUri(file), true);
        },

        /** Register a data URI (an MD file's own image) under its label made a name; resolves to the name. */
        addUri: async function (label, uri, exact) {
            let name = exact ? String(label) : slug(label), n = 2;
            const base = name;
            while (name === 'logo' || (map[name] && map[name] !== uri)) name = base + '-' + n++;
            map[name] = uri;
            if (held) dirty = true;
            else warn(save(map));
            return name;
        },

        /**
         * The Markdown with its images inside, for the MD file: every image the text names by a registered
         * name becomes a reference — ![alt][name] — and the end of the file defines it as a data URI
         * («[name]: data:image/png;base64,…»), so the file shows its pictures anywhere and comes back whole
         * when it is imported (Kelk.importer turns the definitions back into stored images).
         */
        embed: function (md) {
            const self = this, defs = {};
            const out = String(md || '').replace(/!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(\s+"[^"]*")?\s*\)/g, function (all, alt, src, title) {
                if (/^(data:|https?:|blob:)/i.test(src)) return all;
                let key = src; try { key = decodeURIComponent(src); } catch (e) { /* keep */ }
                const uri = self.get(key);
                if (!uri || /[\[\]]/.test(key)) return all;
                defs[key.toLowerCase()] = '[' + key + ']: ' + uri + (title || '');
                return '![' + alt + '][' + key + ']';
            });
            const list = Object.keys(defs).map(function (k) { return defs[k]; });
            return list.length ? out.replace(/\s*$/, '\n\n') + list.join('\n') + '\n' : out;
        },

        /** whether the pictures are kept after the page is closed: false when the browser's storage refused them */
        stored: function () { return stored; },

        /** Hold the storing of added images until flush() (a PDF with forty figures: one write, one message). */
        hold: function () { held++; },
        flush: function () {
            held = Math.max(0, held - 1);
            if (held || !dirty) return chain;
            dirty = false;
            const p = save(map);
            warn(p);
            return p;
        },

        /** Forget images the text no longer uses. */
        prune: function (md) {
            const text = md || '';
            let changed = false;
            Object.keys(map).forEach(function (k) {
                if (text.indexOf('(' + k) < 0 && text.indexOf('(' + encodeURI(k)) < 0 && text.indexOf('"' + k + '"') < 0) { delete map[k]; changed = true; }
            });
            if (changed) save(map);
        },

        /** Swap registered names for data URIs in rendered HTML. */
        resolve: function (root) {
            const self = this;
            K.$$('img[src]', root).forEach(function (img) {
                let src = img.getAttribute('src');
                if (/^(data:|https?:|blob:)/i.test(src)) return;
                try { src = decodeURIComponent(src); } catch (e) { /* keep */ }
                const uri = self.get(src);
                if (uri) img.setAttribute('src', uri);
            });
        },

        /** Give a builder every registered name (and the logo). */
        register: function (b) {
            const logo = K.store.logo();
            if (logo) b.registerImage('logo', logo);
            Object.keys(map).forEach(function (k) { b.registerImage(k, map[k]); });
        }
    };
})(window.Kelk = window.Kelk || {});
