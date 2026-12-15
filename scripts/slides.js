/**
 * Kelk.slides — the preview's views (Document | Slides | Excel) and the way to the deck.
 * At startup: the view toggle (ui.view), the switch with its checks (the slide check, the Excel tables check), the
 * export buttons of the view, and the prompt (Settings → Slides). The deck itself — the slides preview, the .pptx,
 * the full-screen show, the settings a deck sets itself — is scripts/deck.js with lib/pptx/pptx-builder.js, loaded on its
 * first use (Kelk.config.libs.slides: the switch to Slides, a PowerPoint export, Settings → Slides opened; 2.8).
 */
(function (K) {
    'use strict';

    /** the deck once it is here (scripts/deck.js), else null; deck() loads it */
    const loaded = function () { return K.libs.loaded('slides') ? window.KelkDeck : null; };
    const deck = function () { return K.libs.need('slides'); };
    /** A deck's quick signs (3.9.0): a front-matter key only slides read, or a slides comment; slidecheck.js decides. */
    const DECK = [
        /^﻿?---[ \t]*\r?\n(?:(?!---)[^\n]*\n)*?[ \t]*(?:theme|tagline|presenter|classification|aspect|decoration|bullet|contact)[ \t]*:/,
        /<!--[ \t]*(?:layout|chart|diagram|slide)[ \t]*:/
    ];

    K.slides = {
        init: function () {
            const self = this;
            K.$$('[data-view]').forEach(function (b) {
                b.addEventListener('click', function () { self.setView(b.getAttribute('data-view')); });
            });
            const present = K.$('#btn-present');
            if (present) present.addEventListener('click', function () { self.present(); });
            // Settings → Slides: its color pickers show the theme's colors (PptxBuilder's), so the deck comes when it opens
            const group = K.$('#slides-group');
            if (group) group.addEventListener('toggle', function () { if (group.open && !loaded()) deck().then(function () { K.settings.slideColors(Object.assign({}, K.store.settings().slides || {}, K.slides.effective())); }, function () {}); });
            this.applyView();
        },

        /** The front matter of the text on screen (after the last render; nothing before the deck is here). */
        deckMeta: function () { const d = loaded(); return d ? d.deckMeta() : {}; },
        /** Does the deck on screen set this setting itself (slides.theme …)? Then a change is an override for this deck. */
        deckOwns: function (path) { const d = loaded(); return !!d && d.deckOwns(path); },
        /** Override a deck's own setting for this document (null: back to the deck's). */
        override: function (path, v) { const d = loaded(); if (d) d.override(path, v); },
        /** The values this deck uses for the keys it sets (for the color pickers). */
        effective: function () { const d = loaded(); return d ? d.effective() : {}; },

        active: function () { return K.store.getUi('view') === 'slides'; },
        /** The preview's view: 'document' | 'slides' | 'excel' (the Excel view: scripts/sheets.js, loaded on its first use). */
        view: function () { const v = K.store.getUi('view'); return v === 'slides' || v === 'excel' ? v : 'document'; },

        /**
         * Change the view. The two samples are written for their own view: with the about document on
         * screen (unchanged) the Slides view opens the slides sample, and the other way round — a toast
         * says so, and Undo brings the text back. force: into slides without the slide-format check, into Excel
         * without the tables check. v: 'document' | 'slides' | 'excel'.
         */
        setView: async function (v, force) {
            v = v === 'slides' || v === 'excel' ? v : 'document';
            const slides = v === 'slides', was = this.view();
            if (v === was) return;
            const s = K.samples ? await K.samples.of(K.editor.value()) : null;
            // into slides: a text that is plainly not in slide format (the prompt's) stays a document, with a report
            // that says why and offers to make slides anyway (scripts/slidecheck.js, loaded on the first switch)
            if (slides && !force && !s && K.editor.value().trim()) {
                const self = this;
                let sc = null, res = null;
                try { sc = await K.libs.need('slidecheck'); res = sc.check(K.editor.value()); } catch (e) { res = null; }
                if (res && !res.ok) {
                    sc.show(res, function () { self.setView('slides', true); });
                    return;
                }
            }
            // into Excel: a text without a table stays where it is, with a report (scripts/sheets.js)
            if (v === 'excel' && !force && !s && K.editor.value().trim()) {
                const self = this;
                let sh = null;
                try { sh = await K.libs.need('sheets'); } catch (e) { sh = null; }
                if (sh && !sh.hasTables(K.editor.value())) {
                    sh.showNoTables(function () { self.setView('excel', true); });
                    return;
                }
            }
            if (K.ui.report.isCustom()) K.ui.report.close(false);
            if (!slides && loaded()) loaded().stop();          // a slides build under way stops: the other views build none
            K.store.setUi('view', v);
            this.applyView();
            // a sample on screen: each view has its own (the about document, the slides sample, the Excel sample)
            const want = K.samples.setOfView(v);
            if (s && s.set !== want) {
                await K.samples.load(want);
                K.ui.toast(want === 'slides' ? K.i18n.t('toSlidesSample') : want === 'excel' ? K.i18n.t('toExcelSample') : K.i18n.t('toAboutSample'));
            } else K.preview.render();
            K.$('.preview-scroll').scrollTop = 0;
        },

        /**
         * After a paste or an import (scripts/slidecheck.js). Only a whole text coming in — an import, Clear & paste, a
         * paste into an empty editor or over all of it — may switch the view (3.9.0): in Slides, a text plainly not in
         * slide format goes to the document; in the document or Excel view, a deck with strong signs goes to Slides
         * (DECK below, then the check's own rule). A fragment never switches. pasted: the text pasted (an import: null);
         * info: what came in ({ fixes, counts, repaired, at }: scripts/incoming.js) — its report says what was repaired.
         */
        checkIncoming: function (pasted, whole, info) {
            const self = this;
            info = info || { fixes: [] };
            const told = function () {
                // the Excel view: a paste that holds a table → the sheets' summary (typing and other edits: nothing)
                if (self.view() === 'excel' && pasted && pasted.indexOf('|') >= 0) K.libs.need('sheets').then(function (sh) { sh.afterPaste(pasted); }).catch(function () {});
                // a text repaired on its way in: its report (scripts/incoming.js, loaded with the repair)
                if (info.fixes && info.fixes.length) K.libs.need('incoming').then(function (inc) { inc.report(info); }).catch(function () {});
            };
            if (whole && this.active()) { K.libs.need('slidecheck').then(function (sc) { return sc.incoming(info); }).then(function (sw) { if (!sw) told(); }, told); return; }
            if (whole && DECK.some(function (re) { return re.test(K.editor.value()); })) {
                K.libs.need('slidecheck').then(function (sc) { return sc.toSlides(info); }).then(function (to) { if (!to) told(); }, told);
                return;
            }
            if (!this.active() || (info.fixes && info.fixes.length)) told();
        },

        /** Before a PPTX export: false when the text no longer fits and the report offers to export anyway. */
        exportOk: function (anyway) {
            return K.libs.need('slidecheck').then(function (sc) { return sc.beforeExport(anyway); }, function () { return true; });
        },

        /** The toggle, the panes, the primary export button and the name box follow the view. */
        applyView: function () {
            const v = this.view();
            document.body.classList.toggle('view-document', v === 'document');
            document.body.classList.toggle('view-slides', v === 'slides');
            document.body.classList.toggle('view-excel', v === 'excel');
            K.$$('[data-view]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === v)); });
            const doc = K.$('#preview'), sl = K.$('#slides'), sh = K.$('#sheets');
            if (doc) doc.hidden = v !== 'document';
            if (sl) sl.hidden = v !== 'slides';
            if (sh) sh.hidden = v !== 'excel';
            // the export buttons of the view only: PPTX for slides; XLSX and the CSV zip for Excel; DOCX, PDF, HTML and
            // DOC for the document
            const OF = { pptx: 'slides', xlsx: 'excel', csv: 'excel' };
            K.$$('.export-bar [data-export]').forEach(function (b) { b.hidden = (OF[b.getAttribute('data-export')] || 'document') !== v; });
            const sep = K.$('.export-bar .sep');
            if (sep) sep.hidden = v !== 'document';
            if (K.names && K.names.setExt) K.names.setExt({ slides: 'pptx', excel: 'xlsx' }[v] || 'docx');
        },

        /** The slides preview (the deck first, on the first switch to Slides). */
        render: function () {
            if (!this.active()) return Promise.resolve();       // the document view builds no slides
            return deck().then(function (d) { return d.render(); }, function (e) { console.error(e); K.ui.toast(K.i18n.t('failed', e.message), 'error'); });
        },
        /** The .pptx of the text on screen (t: the export's task; the deck and PptxGenJS on the first export, the step named). */
        blob: async function (t) {
            const first = !loaded();
            if (first) t.progress(0, 1000, K.i18n.t('pptx_libs'));     // the step named while the deck loads (its blob names it again)
            return (await deck()).blob(t, first);
        },
        /** The slides full screen. */
        present: async function (from) { return (await deck()).present(from); },
        model: function () { const d = loaded(); return d ? d.model() : null; }
    };
})(window.Kelk = window.Kelk || {});
