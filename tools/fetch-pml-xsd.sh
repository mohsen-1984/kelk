#!/bin/sh
# PresentationML's schema for tests/pptx-validate.js, in CI only (the builders check): transitional/pml.xsd from
# ECMA-376 5th edition Part 4, the archive tests/ooxml-xsd/README.md names, both archives checked by their SHA-256
# (as for the schemas kept in the repository). Nothing is committed and nothing goes into the app zip
# (tools/build-release.sh leaves tests/ out). pml.xsd imports dml-main.xsd, shared-relationshipReference.xsd and
# shared-commonSimpleTypes.xsd, kept in tests/ooxml-xsd/transitional/ already.
#   sh tools/fetch-pml-xsd.sh        writes tests/ooxml-xsd/transitional/pml.xsd (git-ignored)
set -eu
cd "$(dirname "$0")/.."
URL='https://ecma-international.org/wp-content/uploads/ECMA-376-4_5th_edition_december_2016.zip'
OUTER='bd25da1109f73762356596918bf5ff8b74a1331642dba5f1c1d1dfc6bed34ecd'
INNER='d34187520749998af306faf1b730e568b0ca6d88ad24638a407c0a9bb4ca04fc'
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
curl -fsSL --retry 3 -o "$tmp/outer.zip" "$URL"
echo "$OUTER  $tmp/outer.zip" | sha256sum -c -
unzip -q -j "$tmp/outer.zip" '*OfficeOpenXML-XMLSchema-Transitional.zip' -d "$tmp"
echo "$INNER  $tmp/OfficeOpenXML-XMLSchema-Transitional.zip" | sha256sum -c -
unzip -q -j -o "$tmp/OfficeOpenXML-XMLSchema-Transitional.zip" '*pml.xsd' -d tests/ooxml-xsd/transitional
# the kept schemas are still the official ones (pml.xsd imports three of them)
(cd tests/ooxml-xsd && sed -n '/^```$/,/^```$/p' README.md | grep -E '^[0-9a-f]{64}  ' | sha256sum -c --quiet -)
echo "pml.xsd: $(sha256sum tests/ooxml-xsd/transitional/pml.xsd | cut -c1-64)"
