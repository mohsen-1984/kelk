/**
 * Kelk.settings — the Settings pane: the export profile (data-setting="path")
 * and, in its last group, App settings (page behavior, data-ui="path"). Every control
 * is saved on change. The logo is uploaded, dropped or pasted, scaled down
 * and kept in localStorage as a data URI.
 */
(function (K) {
    'use strict';

    function read(el) {
        if (el.type === 'checkbox') return el.checked;
        if (el.type === 'number') { const n = parseFloat(el.value); return isFinite(n) ? n : undefined; }
        return el.value;
    }
    function write(el, v) {
        if (el.type === 'checkbox') el.checked = !!v;
        else el.value = v == null ? '' : v;
    }
    function pathGet(obj, path) {
        return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
    }

    /** Raster logos are scaled to maxLogoPx high (PNG); SVG and small images are kept as they are. */
    function prepareLogo(file) {
        return new Promise(function (resolve, reject) {
            if (!K.images.isImage(file)) { reject(new Error(K.i18n.t('notImage'))); return; }
            const r = new FileReader();
            r.onerror = function () { reject(r.error); };
            r.onload = function () {
                const uri = r.result;
                if (/^data:image\/svg/i.test(uri)) { resolve(uri); return; }
                const img = new Image();
                img.onerror = function () { reject(new Error(K.i18n.t('notImage'))); };
                img.onload = function () {
                    const max = K.config.maxLogoPx;
                    if (img.naturalHeight <= max && uri.length < 400 * 1024) { resolve(uri); return; }
                    const h = Math.min(max, img.naturalHeight), w = Math.round(img.naturalWidth * h / img.naturalHeight);
                    const c = document.createElement('canvas');
                    c.width = w; c.height = h;
                    c.getContext('2d').drawImage(img, 0, 0, w, h);
                    resolve(c.toDataURL('image/png'));
                };
                img.src = uri;
            };
            r.readAsDataURL(file);
        });
    }

    function fillDatalist(id, items) {
        const dl = K.$(id);
        if (dl) dl.innerHTML = items.map(function (f) { return '<option value="' + f + '"></option>'; }).join('');
    }

    function fillSelect(sel, items) {
        const el = K.$(sel);
        if (el) el.innerHTML = items.map(function (f) { return '<option>' + f + '</option>'; }).join('');
    }

    /**
     * Which outputs a setting reaches (P = the preview, H = HTML, F = PDF,
     * W = Word .docx/.doc). The pane's groups say it by where a setting sits;
     * this table is what the code reads: every setting that reaches the
     * preview redraws it at once (onChange), so no setting waits for another.
     */
    const SCOPES = {
        'direction': 'PHFW', 'document.title': 'HFW', 'document.author': 'HFW', 'document.edition': 'HFW', 'document.link': 'HFW',
        'logoHeight': 'HFW', 'headerFooter.mode': 'HFW', 'headerFooter.header': 'HFW', 'headerFooter.footer': 'HFW', 'headerFooter.direction': 'HFW',
        'fonts.bidi': 'PHFW', 'fonts.latin': 'PHFW', 'fonts.bidiSize': 'PHFW', 'fonts.latinSize': 'PHFW', 'fonts.wordOwn': 'W', 'fonts.embed': 'W', 'fonts.wordBidi': 'W', 'fonts.wordLatin': 'W',
        'fonts.xlsxOwn': 'X', 'fonts.xlsxBidi': 'X', 'fonts.xlsxLatin': 'X',
        'toc.enabled': 'PHFW', 'toc.levels': 'PHFW', 'page.size': 'HFW', 'page.orientation': 'HFW', 'page.margin': 'HFW',
        'text.align': 'PHFW', 'text.lineHeight': 'PHFW', 'text.breaks': 'PHFW',
        'page.tableWidth': 'PHFW', 'page.tableMinWidth': 'PHFW', 'page.tableAlign': 'PHFW',
        'tableStyle.lines': 'PHFW', 'tableStyle.fill': 'PHFW', 'tableStyle.total': 'PHFW', 'tableStyle.headerCenter': 'PHFW', 'tableStyle.headerBold': 'PHFW', 'tableStyle.headerColor': 'PHFW', 'tableStyle.stripeColor': 'PHFW', 'tableStyle.borderColor': 'PHFW',
        'code.showLanguage': 'PHFW', 'code.rtlFont': 'PHFW', 'code.font': 'PHFW', 'code.wordFont': 'W', 'code.size': 'PHFW',
        'code.bg': 'PHFW', 'code.headerBg': 'PHFW', 'code.border': 'PHFW', 'quote.border': 'PHFW', 'quote.width': 'PHFW', 'quote.bg': 'PHFW', 'quote.text': 'PHFW',
        'math.html': 'PH', 'math.word': 'W',
        'ui.markdown.designedTables': 'PHFW',     // App → Markdown (3.8.0): designed tables and page breaks
        'ui.markdown.coverSection': 'HFW'         // App → Markdown (3.8.0): the cover section (the preview draws it alike)
    };
    // Settings → Slides reach the slides preview and the .pptx only; Settings → Excel and the XLSX fonts (X), the Excel
    // view's preview and the .xlsx / CSV only
    const reachesPreview = function (path) {
        const view = K.slides ? K.slides.view() : 'document';
        return (SCOPES[path] || '').indexOf('P') >= 0 ||
            ((path.indexOf('slides.') === 0 || /^(fonts\.word|code\.wordFont)/.test(path)) && view === 'slides') ||
            ((path.indexOf('excel.') === 0 || (SCOPES[path] || '').indexOf('X') >= 0) && view === 'excel');
    };
    let renderTimer = 0;

    K.settings = {
        init: function () {
            const self = this;
            fillSelect('[data-setting="fonts.bidi"]', K.config.fontsBidi);
            fillSelect('[data-setting="fonts.latin"]', K.config.fontsLatin);
            const same = K.$('[data-setting="fonts.latin"]');             // '': the text font's own Latin letters
            if (same) same.insertAdjacentHTML('afterbegin', '<option value="" data-i18n="fontLatinSame">' + K.i18n.t('fontLatinSame') + '</option>');
            fillSelect('[data-setting="code.font"]', K.config.fontsCode);
            fillDatalist('#dl-word-fonts', K.config.wordFonts);
            fillDatalist('#dl-word-code-fonts', K.config.wordCodeFonts);
            // Settings → Excel: its words come with the Excel module (scripts/sheets.js), loaded when the group opens
            const xg = K.$('#excel-group');
            if (xg) xg.addEventListener('toggle', function () { if (xg.open) K.libs.need('sheets').catch(function (e) { K.ui.toast(K.i18n.t('failed', e.message), 'error'); }); });

            const live = function (el) { return el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input'; };
            K.$$('[data-setting]').forEach(function (el) {
                el.addEventListener(live(el), function () {
                    const path = el.getAttribute('data-setting'), v = read(el);
                    if (v === undefined) return;
                    // a setting the deck on screen brings itself (front matter): the change is for this deck only
                    if (K.slides && K.slides.deckOwns && K.slides.deckOwns(path)) K.slides.override(path, v);
                    else K.store.set(path, v);
                    el.classList.remove('auto');
                    self.onChange(path, live(el) === 'input');     // typing: redraw after a short pause
                });
            });
            K.$$('[data-ui]').forEach(function (el) {
                el.addEventListener(live(el), function () {
                    K.store.setUi(el.getAttribute('data-ui'), read(el));
                    self.onChange('ui.' + el.getAttribute('data-ui'));
                });
            });

            // automatic values (title, edition, custom header/footer): typed — even
            // emptied — is kept as it is; ↺ brings the automatic value back
            // a link in a hint opens another group and brings it into view (Text → Word)
            K.$$('[data-open-group]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const label = K.$('details.group > summary [data-i18n="' + btn.getAttribute('data-open-group') + '"]');
                    const group = label && label.closest('details');
                    if (!group) return;
                    group.open = true;
                    group.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            });

            // a group of values (table style, code colors, quote box): one ↺ for all of them,
            // shown once any differs from the default (data-reset-keys="path,path,…")
            K.$$('[data-reset-keys]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const keys = btn.getAttribute('data-reset-keys').split(',');
                    keys.forEach(function (path) {
                        if (K.slides && K.slides.deckOwns && K.slides.deckOwns(path)) { K.slides.override(path, null); return; }
                        const d = pathGet(K.config.defaults, path);
                        K.store.set(path, d);
                        const el = K.$('[data-setting="' + path + '"]');
                        if (el) write(el, d);
                    });
                    self.onChange(keys[0]);
                });
            });

            K.$$('[data-reset]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const path = btn.getAttribute('data-reset');
                    if (K.slides && K.slides.deckOwns && K.slides.deckOwns(path)) K.slides.override(path, null);
                    else K.store.set(path, null);
                    self.fillDefaults(true);
                    self.onChange(path);
                });
            });

            // logo: choose, drop or paste
            const setLogo = async function (f) {
                if (!f) return;
                try {
                    const uri = await prepareLogo(f);
                    if (!K.store.saveLogo(uri)) { K.ui.toast(K.i18n.t('logoTooBig'), 'error'); return; }
                    self.showLogo();
                    K.preview.render();
                    K.ui.toast(K.i18n.t('logoSaved'));
                } catch (e) { K.ui.toast(K.i18n.t('failed', e.message), 'error'); }
            };
            K.$('#logo-file').addEventListener('change', function () { const f = this.files && this.files[0]; this.value = ''; setLogo(f); });
            const box = K.$('#logo-box');
            ['dragenter', 'dragover'].forEach(function (ev) {
                box.addEventListener(ev, function (e) {
                    if (!e.dataTransfer || Array.from(e.dataTransfer.types || []).indexOf('Files') < 0) return;
                    e.preventDefault(); box.classList.add('dragging');
                });
            });
            ['dragleave', 'drop'].forEach(function (ev) { box.addEventListener(ev, function () { box.classList.remove('dragging'); }); });
            box.addEventListener('drop', function (e) {
                const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
                if (!f) return;
                e.preventDefault(); setLogo(f);
            });
            box.addEventListener('paste', function (e) {
                const f = Array.from((e.clipboardData && e.clipboardData.files) || []).filter(K.images.isImage)[0];
                if (f) { e.preventDefault(); setLogo(f); }
            });
            K.$('#logo-remove').addEventListener('click', function () { K.store.saveLogo(''); self.showLogo(); K.preview.render(); });

            // backup: the export profile and the logo (page behavior is not part of it)
            K.$('#set-export').addEventListener('click', function () {
                const data = { app: 'kelk', version: K.config.version, settings: K.store.settings(), logo: K.store.logo() };
                K.ui.download(JSON.stringify(data, null, 2), 'application/json', 'kelk-settings.json');
                K.ui.toast(K.i18n.t('settingsSaved'));
            });
            K.$('#set-import-file').addEventListener('change', async function () {
                const f = this.files && this.files[0];
                this.value = '';
                if (!f) return;
                try {
                    const data = JSON.parse(await f.text());
                    if (!data || data.app !== 'kelk' || typeof data.settings !== 'object') throw new Error(K.i18n.t('notSettings'));
                    K.store.replaceSettings(data.settings);          // an older file goes through Kelk.store.migrate
                    if (data.logo !== undefined) K.store.saveLogo(data.logo);
                    self.load();
                    K.ui.toast(K.i18n.t('settingsLoaded'));
                } catch (e) { K.ui.toast(K.i18n.t('failed', e.message), 'error'); }
            });
            // every setting back to its default — from the App group and from the pane's bar;
            // whatever was changed or not (the stored profile is dropped and read again)
            const resetAll = function () {
                // no confirm: the toast offers to undo it
                const before = JSON.stringify(K.store.settings());
                K.store.resetSettings();
                self.load();
                K.ui.toast(K.i18n.t('settingsReset'), 'info', 8000, {
                    label: K.i18n.t('undoAction'),
                    run: function () { K.store.replaceSettings(JSON.parse(before)); self.load(); }
                });
            };
            K.$('#set-reset').addEventListener('click', resetAll);
            const headReset = K.$('#settings-reset');
            if (headReset) headReset.addEventListener('click', resetAll);

            this.load();
            if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { self.onChange('fonts.'); });
        },

        /** The font pack of the interface language under Settings → Fonts (hidden when it has none). */
        fontPack: function () {
            const box = K.$('#word-font-pack');
            if (!box) return;
            const p = (K.config.wordFontPacks || {})[K.i18n.lang] || {};
            box.hidden = !p.zip;
            if (p.zip) K.$('#word-font-zip').setAttribute('href', p.zip);
            const names = Object.keys(p.sites || {});
            box.querySelectorAll('.font-site').forEach(function (a, i) {     // a link per font's web page
                a.hidden = !names[i];
                if (names[i]) { a.href = p.sites[names[i]]; a.lastChild.textContent = K.i18n.t('wordFontsSite').replace('{font}', names[i]); }
            });
        },

        /** Stored values → controls and page state. */
        load: function () {
            const s = K.store.settings(), u = K.store.ui();
            K.$$('[data-setting]').forEach(function (el) { write(el, pathGet(s, el.getAttribute('data-setting'))); el.classList.remove('auto'); });
            K.$$('[data-ui]').forEach(function (el) { write(el, pathGet(u, el.getAttribute('data-ui'))); });
            this.showLogo();
            this.fontPack();
            this.onChange('*');
            this.fillDefaults(true);
        },

        showLogo: function () {
            const logo = K.store.logo();
            const thumb = K.$('#logo-thumb');
            thumb.innerHTML = '';
            if (logo) {
                const img = document.createElement('img');
                img.src = logo;
                img.alt = K.i18n.t('logoAlt');
                thumb.appendChild(img);
            } else {
                thumb.textContent = K.i18n.t('logoNone');
            }
            K.$('#logo-remove').hidden = !logo;
        },

        /**
         * Fields whose stored value is null show their automatic value (muted),
         * and their ↺ button hides; a typed value shows ↺. `force` also fills a
         * focused field (right after ↺).
         */
        fillDefaults: function (force) {
            const auto = {
                'document.title': function () { return K.names.autoTitle(true); },
                'document.edition': function () { return K.names.defaultEdition(); },
                'fonts.wordBidi': function () { return K.settings.fontsFor('html').bidi; },
                'fonts.wordLatin': function () { return K.settings.fontsFor('html').latin; },
                'headerFooter.header': function () { return (K.config.samples[K.i18n.lang] || K.config.samples.fa).header; },
                'headerFooter.footer': function () { return (K.config.samples[K.i18n.lang] || K.config.samples.fa).footer; },
                'slides.footer': function () { const m = K.slides && K.slides.deckMeta ? K.slides.deckMeta() : {}; return m.footer != null ? String(m.footer) : (m.title || K.names.title() || ''); }
            };
            Object.keys(auto).forEach(function (path) {
                const el = K.$('[data-setting="' + path + '"]');
                const btn = K.$('[data-reset="' + path + '"]');
                const isAuto = K.store.get(path) == null;
                if (btn) btn.hidden = isAuto;
                if (!el) return;
                if (isAuto && (force || document.activeElement !== el)) {
                    el.value = auto[path]();
                    el.classList.add('auto');
                } else if (!isAuto) el.classList.remove('auto');
                if (path === 'document.title') el.placeholder = K.i18n.t('untitled');   // سند / document / مستند
            });
        },

        /**
         * Color pickers the table style does not use are dimmed and disabled
         * (no header fill, no stripes, no lines); their color is kept for later.
         * @param {{ lines, fill, total }} t - the stored table style
         */
        tableColorsInUse: function (t) {
            const F = (typeof BuilderBase !== 'undefined' && BuilderBase.TABLE_FILLS) || null;
            if (!F) return;
            const fill = F[t.fill] || {}, used = {};
            Object.keys(fill).forEach(function (k) { used[fill[k]] = true; });       // 'header' | 'stripe'
            const uses = { headerColor: !!used.header, stripeColor: !!used.stripe, borderColor: t.lines !== 'none' || !!t.total };
            Object.keys(uses).forEach(function (key) {
                const el = K.$('[data-setting="tableStyle.' + key + '"]');
                if (!el) return;
                el.disabled = !uses[key];
                el.closest('.field').classList.toggle('unused', el.disabled);
            });
        },

        /**
         * Settings → Slides: the two color pickers show the theme's colors while no color of one's own
         * is set ('' — the ↺ of the pair brings that back); a theme of the deck's front matter still wins.
         */
        slideColors: function (sl) {
            const B = typeof PptxBuilder !== 'undefined' ? PptxBuilder : null;
            const name = sl.theme && B ? (B.THEMES[sl.theme] ? sl.theme : B.THEME_ALIAS[sl.theme]) : 'modern-emerald';
            const T = (B && B.THEMES[name || 'modern-emerald']) || null;
            if (!T) return;
            ['primary', 'accent'].forEach(function (k) {
                const el = K.$('[data-setting="slides.' + k + '"]');
                if (!el) return;
                el.value = sl[k] || '#' + T[k].toLowerCase();
                el.classList.toggle('auto', !sl[k]);
            });
        },

        /** Font fields: a note, in red, when the chosen or typed font is not installed on this computer. */
        checkWordFonts: function () {
            K.$$('[data-font-check]').forEach(function (el) {
                const note = K.$(el.getAttribute('data-font-check'));
                const v = el.value.trim();
                if (!note) return;
                // a DOCX / PPTX font Kelk ships is embedded (Settings → Fonts → Embed fonts): the reader needs nothing
                if (!v || (el.closest('#word-fonts') && K.store.settings().fonts.embed && K.config.pdfFonts[v])) { note.hidden = true; return; }
                K.fonts.installed(v).then(function (yes) { if (el.value.trim() === v) note.hidden = yes; });
            });
        },

        /**
         * The fonts of an output (Settings → Fonts): one choice for the preview and every builder; DOCX, DOC and
         * PPTX take their own fonts when fonts.wordOwn is on (a field left empty: the font above). The PDF carries
         * its fonts, so a Latin font Kelk does not ship becomes the text font's Latin letters (or DejaVu Sans).
         * XLSX takes its own fonts when fonts.xlsxOwn is on (the default: Excel cannot embed fonts).
     * @param {string} kind - 'html' (and the page) | 'pdf' | 'docx' | 'doc' | 'pptx' | 'xlsx'
         * @returns {{ bidi: string, latin: string, code: string }}
         */
        fontsFor: function (kind) {
            const s = K.store.settings(), C = K.config, f = s.fonts;
            const noLatin = C.fontsNoLatin.indexOf(f.bidi) >= 0;
            const out = { bidi: f.bidi, latin: f.latin || (noLatin ? C.noLatinWord : f.bidi), code: s.code.font };
            if (kind === 'pdf' && !C.pdfFonts[out.latin]) out.latin = noLatin ? 'DejaVu Sans' : f.bidi;
            const own = function (v, base) { return String(v || '').trim() || base; };
            if (/^(docx|doc|pptx)$/.test(kind) && f.wordOwn) {
                return { bidi: own(f.wordBidi, out.bidi), latin: own(f.wordLatin, out.latin), code: own(s.code.wordFont, out.code) };
            }
            if (kind === 'xlsx' && f.xlsxOwn) return { bidi: own(f.xlsxBidi, out.bidi), latin: own(f.xlsxLatin, out.latin), code: out.code };
            return out;
        },

        /** Fonts of the page (editor + preview): the HTML export's; a font shown from its PDF file loads on first use. */
        applyFonts: function () {
            const s = K.store.settings(), root = document.documentElement.style;
            const f = this.fontsFor('html'), bidi = f.bidi, latin = f.latin, code = f.code;
            [bidi, latin].forEach(function (x) { if (K.config.fontsFromPdf.indexOf(x) >= 0) K.fonts.fromPdf(x); });
            root.setProperty('--font-content', '"' + bidi + '", "' + latin + '", system-ui, sans-serif');
            root.setProperty('--font-latin', '"' + latin + '", system-ui, sans-serif');
            root.setProperty('--font-mono', '"' + code + '", ui-monospace, Consolas, monospace');
            root.setProperty('--doc-size', ((+s.fonts.bidiSize || 12) * 4 / 3).toFixed(1) + 'px');
        },

        /**
         * Side effects of a changed setting. `typing` (text and number fields)
         * redraws the preview after a short pause instead of on every key.
         */
        onChange: function (path, typing) {
            const s = K.store.settings();
            const all = path === '*';
            if (all || path.indexOf('fonts.') === 0 || path.indexOf('code.') === 0) {
                this.applyFonts();
                this.checkWordFonts();
                const own = K.$('#word-fonts');
                if (own) own.hidden = !s.fonts.wordOwn;
                const xl = K.$('#xlsx-fonts');
                if (xl) xl.hidden = !s.fonts.xlsxOwn;
                if (path === 'fonts.wordOwn' || path === 'fonts.bidi' || path === 'fonts.latin') this.fillDefaults();
            }
            if (all || path.indexOf('tableStyle.') === 0) this.tableColorsInUse(s.tableStyle || {});
            if (all || path === 'excel.sheets') { const one = K.$('#ex-one'); if (one) one.hidden = (s.excel || {}).sheets !== 'one'; }
            if (all || path === 'page.tableWidth') {           // the minimum width counts with "auto" only
                const auto = (s.page.tableWidth || 'auto') === 'auto', f = K.$('#f-table-min');
                if (f) { f.classList.toggle('unused', !auto); f.querySelector('select').disabled = !auto; }
            }
            K.$$('[data-reset-keys]').forEach(function (btn) {
                const keys = btn.getAttribute('data-reset-keys').split(',');
                if (!all && keys.indexOf(path) < 0) return;
                btn.hidden = !keys.some(function (p) {
                    const d = pathGet(K.config.defaults, p), v = pathGet(s, p);
                    return String(v === undefined ? d : v).toLowerCase() !== String(d).toLowerCase();
                });
            });
            if (all || path.indexOf('slides.') === 0) this.slideColors(Object.assign({}, s.slides || {}, K.slides && K.slides.effective ? K.slides.effective() : {}));
            if (all || path === 'headerFooter.mode') {
                K.$('#hf-custom').hidden = s.headerFooter.mode !== 'custom';
            }
            if (all || reachesPreview(path)) {
                if (typing) K.preview.renderSoon(200);      // the preview's own timer: an export flushes it
                else K.preview.render();
            } else K.names.refresh();
        }
    };
})(window.Kelk = window.Kelk || {});
