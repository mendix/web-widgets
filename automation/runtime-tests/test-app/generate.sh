#!/usr/bin/env bash
# Creates the runtime-tests Mendix app from scratch: a blank 11.15.0 project (`mxcli new`) plus model.mdl.
#
#   test-app/generate.sh <output-dir>     # <output-dir> must not exist or be empty
#   test-app/generate.sh --check          # only check that this mxcli can build the app (runtime.sh start runs it first)
#
# The pages hold the harness widgets: $RUNTIME_TESTS_WIDGETS must be a folder with their MPKs
# (runtime/runtime.sh start builds them there). Every *.mpk in it is copied into <output-dir>/widgets.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="${1:?usage: generate.sh <output-dir> | --check}"
MENDIX_VERSION="${MENDIX_VERSION:-11.15.0}"
APP_NAME=RuntimeTests
# The mxcli release this app was last generated and tested with.
TESTED_MXCLI="nightly-20261130-b8a764c54"

# Fails fast, before the slow steps, when mxcli is missing or cannot read model.mdl.
check_mxcli() {
    if ! command -v mxcli >/dev/null; then
        echo "mxcli is not on PATH. Install it (tested with $TESTED_MXCLI)." >&2
        exit 1
    fi
    local version
    version="$(mxcli --version 2>/dev/null | head -1)"
    echo "using ${version:-mxcli (unknown version)}"
    # Syntax and model-free rules only: no project exists yet. Run outside any project folder so mxcli does not
    # pick up an .mpr from the current directory.
    local no_project=()
    mxcli check --help 2>&1 | grep -q -- "--no-project" && no_project=(--no-project)
    if ! (cd "${TMPDIR:-/tmp}" && mxcli check ${no_project[@]+"${no_project[@]}"} "$HERE/model.mdl" >/dev/null 2>&1); then
        echo "This mxcli cannot read test-app/model.mdl ($version)." >&2
        echo "Details: mxcli check $HERE/model.mdl" >&2
        echo "Update mxcli; the app was tested with $TESTED_MXCLI." >&2
        exit 1
    fi
}

check_mxcli
[[ "$OUT" == "--check" ]] && exit 0

# Newer mxcli releases apply a theme and an app layout by default; keep plain Atlas there. Older releases have no
# --theme/--layout flags and keep plain Atlas anyway, so the flags are passed only when `mxcli new` knows them.
NEW_FLAGS=()
NEW_HELP="$(mxcli new --help 2>&1 || true)"
grep -q -- "--theme" <<<"$NEW_HELP" && NEW_FLAGS+=(--theme none)
grep -q -- "--layout" <<<"$NEW_HELP" && NEW_FLAGS+=(--layout none)

mxcli new "$APP_NAME" --version "$MENDIX_VERSION" ${NEW_FLAGS[@]+"${NEW_FLAGS[@]}"} --skip-init --output-dir "$OUT"
# `mxcli new` links the mxcli binary into the project; the app does not need it.
rm -f "$OUT/mxcli"
# Before the model, so model.mdl can place the harness widgets on their pages.
for mpk in com.mendix.widget.harness.DatasourceHarness.mpk com.mendix.widget.harness.ValueHarness.mpk; do
    [[ -f "${RUNTIME_TESTS_WIDGETS:-}/$mpk" ]] ||
        { echo "Missing ${RUNTIME_TESTS_WIDGETS:-\$RUNTIME_TESTS_WIDGETS}/$mpk (runtime/runtime.sh start builds it)" >&2; exit 1; }
done
cp "$RUNTIME_TESTS_WIDGETS"/*.mpk "$OUT/widgets/"
mxcli exec -q "$HERE/model.mdl" -p "$OUT/$APP_NAME.mpr"
python3 -I "$HERE/fix-association-ref.py" "$OUT/$APP_NAME.mpr" \
    RuntimeTests.Item_Category RuntimeTests.Item RuntimeTests.Category

echo "generated $OUT/$APP_NAME.mpr"
