#!/usr/bin/env bash
# Finds an mxcli that can build the test app, and installs the tested release when there is none.
#
#   test-app/mxcli.sh resolve          # print the mxcli to use; installs the tested release if needed
#   test-app/mxcli.sh check            # like resolve, but never installs: fails when no usable mxcli exists
#   test-app/mxcli.sh install [--force] # download the tested release into the cache (--force downloads it again)
#
# Order: $MXCLI if set, else `mxcli` on PATH, else the tested release in $MXCLI_CACHE. An mxcli counts as usable
# when `mxcli check` reads test-app/model.mdl. The installed copy lives only in the cache; it never replaces the
# mxcli on PATH. Status lines go to stderr; `resolve` prints only the path on stdout.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# The mxcli release this app was last generated and tested with.
MXCLI_TAG="${MXCLI_TAG:-nightly-20261130-b8a764c54}"
MXCLI_REPO="mendixlabs/mxcli"
MXCLI_CACHE="${MXCLI_CACHE:-${XDG_CACHE_HOME:-$HOME/.cache}/tim-runtime-tests-tools/mxcli}"
CACHED="$MXCLI_CACHE/$MXCLI_TAG/mxcli"

say() { echo "[mxcli] $*" >&2; }

# True when the given mxcli can read model.mdl. Syntax and model-free rules only: no project exists yet. Runs
# outside any project folder so mxcli does not pick up an .mpr from the current directory.
usable() {
    local bin="$1" no_project=()
    [[ -x "$bin" ]] || return 1
    "$bin" check --help 2>&1 | grep -q -- "--no-project" && no_project=(--no-project)
    (cd "${TMPDIR:-/tmp}" && "$bin" check ${no_project[@]+"${no_project[@]}"} "$HERE/model.mdl" >/dev/null 2>&1)
}

version_of() {
    "$1" --version 2>/dev/null | head -1 || true
}

asset_name() {
    local os arch
    case "$(uname -s)" in
        Linux) os=linux ;;
        Darwin) os=darwin ;;
        *) say "unsupported OS $(uname -s); set MXCLI to an mxcli binary"; exit 1 ;;
    esac
    case "$(uname -m)" in
        x86_64 | amd64) arch=amd64 ;;
        arm64 | aarch64) arch=arm64 ;;
        *) say "unsupported CPU $(uname -m); set MXCLI to an mxcli binary"; exit 1 ;;
    esac
    echo "mxcli-$os-$arch"
}

install() {
    if [[ "${1:-}" != "--force" ]] && [[ -x "$CACHED" ]]; then
        say "$MXCLI_TAG already installed at $CACHED"
        return
    fi
    local url tmp
    url="https://github.com/$MXCLI_REPO/releases/download/$MXCLI_TAG/$(asset_name)"
    say "downloading $MXCLI_TAG from $url"
    mkdir -p "$(dirname "$CACHED")"
    tmp="$(mktemp "$(dirname "$CACHED")/mxcli.XXXXXX")"
    if ! curl -fL --progress-bar --retry 2 -o "$tmp" "$url"; then
        rm -f "$tmp"
        say "download failed: $url"
        exit 1
    fi
    chmod +x "$tmp"
    mv "$tmp" "$CACHED"
    say "installed $(version_of "$CACHED") at $CACHED"
}

# Prints the mxcli to use. With "no-install" it fails instead of downloading.
resolve() {
    local mode="${1:-}" candidate=""
    if [[ -n "${MXCLI:-}" ]]; then
        candidate="$MXCLI"
    elif command -v mxcli >/dev/null; then
        candidate="$(command -v mxcli)"
    fi
    if [[ -n "$candidate" ]]; then
        if usable "$candidate"; then
            say "using $(version_of "$candidate") ($candidate)"
            echo "$candidate"
            return
        fi
        say "$candidate ($(version_of "$candidate")) cannot read test-app/model.mdl"
    else
        say "no mxcli on PATH"
    fi
    if ! usable "$CACHED"; then
        if [[ "$mode" == "no-install" ]]; then
            say "run 'pnpm run mxcli:install' to install the tested release $MXCLI_TAG"
            exit 1
        fi
        install --force
        usable "$CACHED" || { say "$MXCLI_TAG cannot read test-app/model.mdl either"; exit 1; }
    fi
    say "using $(version_of "$CACHED") ($CACHED)"
    echo "$CACHED"
}

case "${1:-}" in
    resolve) resolve ;;
    check) resolve no-install >/dev/null ;;
    install)
        shift
        install "$@"
        ;;
    *)
        echo "Usage: $0 resolve|check|install [--force]" >&2
        exit 1
        ;;
esac
