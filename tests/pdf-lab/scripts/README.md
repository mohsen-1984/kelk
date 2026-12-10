# tests/pdf-lab/scripts/ — the lab's scripts

The generators of the lab's PDFs (`make-*.js`, `make-*.py`), the runners (`run-import.js`, `golden.js`, the fuzz and
held-out sets), the gate (`gate.js`) and the inspection tools. `env.js` holds the shared paths and finds the lab page
and the importer in a Kelk tree of either layout. How a lab file is made and scored: [`../README.md`](../README.md).
