#!/usr/bin/env bash
# The EmployeeDB module's source: the Mendix project EmployeeDB_Main.mpr of mendix/testProjects at a pinned tag.
#
#   test-app/employee-db.sh fetch     # print the project's path; downloads it into the cache when it is not there
#   test-app/employee-db.sh version   # print the pinned tag and checksum (part of the generated app's cache key)
#
# generate.sh exports the module from this project and installs it into the test app. Status lines go to stderr;
# `fetch` prints only the path on stdout.
set -euo pipefail

# The module version the test app uses. To bump it, change both: the tag, and the SHA-256 of EmployeeDB_Main.mpr at
# that tag (a download that does not match is refused; the message prints the checksum it got).
EMPLOYEE_DB_TAG="${EMPLOYEE_DB_TAG:-employee-db-v0.8.0}"
EMPLOYEE_DB_SHA256="${EMPLOYEE_DB_SHA256:-5d830e8ca687aa4dd8297ead2d10d494ee3f1537fd97ebe73e5e608aed1a000b}"
EMPLOYEE_DB_REPO="mendix/testProjects"
EMPLOYEE_DB_CACHE="${EMPLOYEE_DB_CACHE:-${XDG_CACHE_HOME:-$HOME/.cache}/tim-runtime-tests-tools/employee-db}"
CACHED="$EMPLOYEE_DB_CACHE/$EMPLOYEE_DB_TAG/EmployeeDB_Main.mpr"

say() { echo "[employee-db] $*" >&2; }

sha256_of() {
    python3 -I -c 'import hashlib, sys; print(hashlib.sha256(open(sys.argv[1], "rb").read()).hexdigest())' "$1"
}

fetch() {
    if [[ -f "$CACHED" && "$(sha256_of "$CACHED")" == "$EMPLOYEE_DB_SHA256" ]]; then
        echo "$CACHED"
        return
    fi
    local url tmp actual
    url="https://raw.githubusercontent.com/$EMPLOYEE_DB_REPO/$EMPLOYEE_DB_TAG/EmployeeDB_Main.mpr"
    say "downloading $EMPLOYEE_DB_TAG from $url"
    mkdir -p "$(dirname "$CACHED")"
    tmp="$(mktemp "$(dirname "$CACHED")/EmployeeDB_Main.XXXXXX")"
    if ! curl -fL --silent --show-error --retry 2 -o "$tmp" "$url"; then
        rm -f "$tmp"
        say "download failed: $url"
        exit 1
    fi
    actual="$(sha256_of "$tmp")"
    if [[ "$actual" != "$EMPLOYEE_DB_SHA256" ]]; then
        rm -f "$tmp"
        say "checksum of $url is $actual, expected $EMPLOYEE_DB_SHA256 (EMPLOYEE_DB_SHA256 in test-app/employee-db.sh)"
        exit 1
    fi
    mv "$tmp" "$CACHED"
    echo "$CACHED"
}

case "${1:-}" in
    fetch) fetch ;;
    version) echo "$EMPLOYEE_DB_TAG $EMPLOYEE_DB_SHA256" ;;
    *)
        echo "Usage: $0 fetch|version" >&2
        exit 1
        ;;
esac
