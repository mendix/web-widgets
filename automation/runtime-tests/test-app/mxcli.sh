#!/usr/bin/env bash
# Finds an mxcli that can build the test app, and installs the tested release when there is none.
#
#   test-app/mxcli.sh resolve          # print the mxcli to use; installs the tested release if needed
#   test-app/mxcli.sh check            # like resolve, but never installs: fails when no usable mxcli exists
#   test-app/mxcli.sh install [--force] # download the tested release into the cache (--force downloads it again)
#   test-app/mxcli.sh linux            # print a Linux mxcli for the generator container (runtime.sh start uses it)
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

# $1: target OS (linux|darwin), default: this machine's.
asset_name() {
    local os="${1:-}" arch
    if [[ -z "$os" ]]; then
        case "$(uname -s)" in
            Linux) os=linux ;;
            Darwin) os=darwin ;;
            *) say "unsupported OS $(uname -s); set MXCLI to an mxcli binary"; exit 1 ;;
        esac
    fi
    case "$(uname -m)" in
        x86_64 | amd64) arch=amd64 ;;
        arm64 | aarch64) arch=arm64 ;;
        *) say "unsupported CPU $(uname -m); set MXCLI to an mxcli binary"; exit 1 ;;
    esac
    echo "mxcli-$os-$arch"
}

# install [--force] [<target os>]: downloads into $CACHED, or into the cache's linux/ folder for "linux" on another OS.
install() {
    local force=0
    if [[ "${1:-}" == "--force" ]]; then
        force=1
        shift
    fi
    local target_os="${1:-}" dest="$CACHED"
    [[ -n "$target_os" ]] && dest="$MXCLI_CACHE/$MXCLI_TAG/$target_os/mxcli"
    if [[ $force -eq 0 && -x "$dest" ]]; then
        say "$MXCLI_TAG ${target_os:+($target_os) }already installed at $dest"
        return
    fi
    local url tmp
    url="https://github.com/$MXCLI_REPO/releases/download/$MXCLI_TAG/$(asset_name "$target_os")"
    say "downloading $MXCLI_TAG from $url"
    mkdir -p "$(dirname "$dest")"
    tmp="$(mktemp "$(dirname "$dest")/mxcli.XXXXXX")"
    if ! curl -fL --progress-bar --retry 2 -o "$tmp" "$url"; then
        rm -f "$tmp"
        say "download failed: $url"
        exit 1
    fi
    chmod +x "$tmp"
    mv "$tmp" "$dest"
    say "installed $MXCLI_TAG at $dest"
}

# The app is generated in the mxbuild Linux container (runtime.sh start), so it needs a Linux mxcli. On Linux the
# usual one works there; on macOS the Linux build of the tested release is downloaded into the cache.
linux() {
    if [[ "$(uname -s)" == "Linux" && -z "${MXCLI_FORCE_DOWNLOAD:-}" ]]; then
        resolve
        return
    fi
    install linux >&2
    echo "$MXCLI_CACHE/$MXCLI_TAG/linux/mxcli"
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
    linux) linux ;;
    install)
        shift
        install "$@"
        ;;
    *)
        echo "Usage: $0 resolve|check|install [--force]|linux" >&2
        exit 1
        ;;
esac
