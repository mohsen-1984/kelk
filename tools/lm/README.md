# tools/lm/ — the Persian language model

- **lm.json** — the model: letter unigrams, bigrams and trigrams inside words, and the words seen often enough, with
  their counts. Written by `tools/build/build-lm.js`; its `file://` copy is `lib/pdf-import/lm-fa.js`.
- **kelk-text.txt** — Kelk's own Persian text, one of the model's sources.

The other sources (the Leipzig Corpora Collection, Iranian Persian; CC BY) are not committed: `build-lm.js` says
where to download them, and `THIRD-PARTY-NOTICES.md` credits them. The lab's expected text is held out.
