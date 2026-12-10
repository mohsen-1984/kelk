# docs/samples/ — the app's samples

One folder per view of the app, each sample in Persian, English and Arabic (`<name>.<lang>.md`). `tools/build/build-samples.js` turns them into the
scripts the app loads (`*.js`, generated: do not edit by hand); CI's *freshness* check fails when one is stale.

| Folder, sample | Opened by |
|---|---|
| [document/](document/) `about-kelk-and-samples` | The document view: what Kelk is and what every output can do |
| [slides/](slides/) `slides-sample` | The Slides view: the showcase of what a deck can do |
| [excel/](excel/) `excel-sample` | The Excel view: sheets, numbers and links |
