#!/usr/bin/env bash
# Creates the runtime-tests Mendix app from scratch: a blank 11.15.0 project (`mxcli new`) plus model.mdl.
#
#   test-app/generate.sh <output-dir>     # <output-dir> must not exist or be empty
#
# Harness MPKs found in $RUNTIME_TESTS_WIDGETS (a folder of *.mpk) are copied into <output-dir>/widgets.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="${1:?usage: generate.sh <output-dir>}"
MENDIX_VERSION="${MENDIX_VERSION:-11.15.0}"
APP_NAME=RuntimeTests

command -v mxcli >/dev/null || { echo "mxcli is not on PATH" >&2; exit 1; }

mxcli new "$APP_NAME" --version "$MENDIX_VERSION" --theme none --layout none --skip-init --output-dir "$OUT"
# `mxcli new` links the mxcli binary into the project; the app does not need it.
rm -f "$OUT/mxcli"
# Before the model, so model.mdl can place the harness widgets on their pages.
if [[ -n "${RUNTIME_TESTS_WIDGETS:-}" ]]; then
    shopt -s nullglob
    for mpk in "$RUNTIME_TESTS_WIDGETS"/*.mpk; do
        cp "$mpk" "$OUT/widgets/"
        echo "added widget $(basename "$mpk")"
    done
fi
mxcli exec -q "$HERE/model.mdl" -p "$OUT/$APP_NAME.mpr"

echo "generated $OUT/$APP_NAME.mpr"
