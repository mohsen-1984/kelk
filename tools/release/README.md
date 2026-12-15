# tools/release/ — Release tools

What a release needs besides the version (`docs/RELEASING.md`).

| File | What it does |
|---|---|
| **build-release.sh** | The two release zips from the committed tree (`kelk_<v>.zip`, the app; `kelk-with-pdf-lab_<v>.zip`, the whole tree). CI's *release* runs it on a published release. |
| **notes.js** | The release notes from `CHANGELOG.md` (`node tools/release/notes.js x.y.z --out notes.md`): one line per paragraph and list entry, as GitHub's release page wants (3.14.1). |
| **screenshots.js** | Takes the README's pictures (`docs/screenshots/*.png`) from the app, in English, Persian and Arabic: run it in a release's pull request, after the version is set. |
| **og-image.html** | Source page for `assets/og-image.png` (the Open Graph / social-media link preview). Screenshot this at 1200 × 630 px after visual changes. |
