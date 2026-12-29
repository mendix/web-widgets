#!/usr/bin/env bash
# Creates the runtime-tests Mendix app from scratch: a blank 11.15.0 project (`mxcli new`), the EmployeeDB module
# (employee-db.sh) and model.mdl.
#
#   test-app/generate.sh <output-dir>     # <output-dir> must not exist or be empty
#   test-app/generate.sh --check          # only find (or install) an mxcli that can build the app
#
# The pages hold the harness widgets: $RUNTIME_TESTS_WIDGETS must be a folder with their MPKs
# (runtime/runtime.sh start builds them there). Every *.mpk in it is copied into <output-dir>/widgets.
# $EMPLOYEE_DB_MPR is the EmployeeDB source project; when unset, employee-db.sh downloads it.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="${1:?usage: generate.sh <output-dir> | --check}"
MENDIX_VERSION="${MENDIX_VERSION:-11.15.0}"
APP_NAME=RuntimeTests
# Finds a usable mxcli, downloading the tested release into the cache when there is none (test-app/mxcli.sh).
MX="$("$HERE/mxcli.sh" resolve)"
[[ "$OUT" == "--check" ]] && exit 0

# Newer mxcli releases apply a theme and an app layout by default; keep plain Atlas there. Older releases have no
# --theme/--layout flags and keep plain Atlas anyway, so the flags are passed only when `mxcli new` knows them.
NEW_FLAGS=()
NEW_HELP="$("$MX" new --help 2>&1 || true)"
grep -q -- "--theme" <<<"$NEW_HELP" && NEW_FLAGS+=(--theme none)
grep -q -- "--layout" <<<"$NEW_HELP" && NEW_FLAGS+=(--layout none)

"$MX" new "$APP_NAME" --version "$MENDIX_VERSION" ${NEW_FLAGS[@]+"${NEW_FLAGS[@]}"} --skip-init --output-dir "$OUT"
# `mxcli new` links the mxcli binary into the project; the app does not need it.
rm -f "$OUT/mxcli"
# Before the model, so model.mdl can place the harness widgets on their pages.
for mpk in com.mendix.widget.harness.DatasourceHarness.mpk com.mendix.widget.harness.ValueHarness.mpk; do
    [[ -f "${RUNTIME_TESTS_WIDGETS:-}/$mpk" ]] ||
        { echo "Missing ${RUNTIME_TESTS_WIDGETS:-\$RUNTIME_TESTS_WIDGETS}/$mpk (runtime/runtime.sh start builds it)" >&2; exit 1; }
done
cp "$RUNTIME_TESTS_WIDGETS"/*.mpk "$OUT/widgets/"

# Also before the model: model.mdl uses the module. The source project is Mendix 10.6, and mxcli refuses to export
# with another version's mx unless --mxbuild-path names it.
EMPLOYEE_DB_MPR="${EMPLOYEE_DB_MPR:-$("$HERE/employee-db.sh" fetch)}"
MX_DIR="${MXBUILD_PATH:-$HOME/.mxcli/mxbuild/$MENDIX_VERSION/modeler}"
EXPORT_DIR="$(mktemp -d)"
trap 'rm -rf "$EXPORT_DIR"' EXIT
cp "$EMPLOYEE_DB_MPR" "$EXPORT_DIR/EmployeeDB_Main.mpr"
"$MX" marketplace package EmployeeDB -q -p "$EXPORT_DIR/EmployeeDB_Main.mpr" --mxbuild-path "$MX_DIR" \
    --output-dir "$EXPORT_DIR"
"$MX" marketplace install -q --file "$EXPORT_DIR/EmployeeDB.mpk" -p "$OUT/$APP_NAME.mpr"

"$MX" exec -q "$HERE/model.mdl" -p "$OUT/$APP_NAME.mpr"
# The mxbuild image has no python3: runtime.sh start sets GENERATE_SKIP_FIX there and runs this step on the host.
if [[ -z "${GENERATE_SKIP_FIX:-}" ]]; then
    python3 -I "$HERE/fix-association-ref.py" "$OUT/$APP_NAME.mpr" \
        RuntimeTests.Item_Category RuntimeTests.Item RuntimeTests.Category
fi

echo "generated $OUT/$APP_NAME.mpr"
