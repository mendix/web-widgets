#!/usr/bin/env bash
# Runs the datagrid-web test project on a real Mendix runtime with automation/run-e2e's Docker setup
# (mxbuild + mxruntime images, docker-compose.yml, m2ee.yml). Datagrid is replaced by a probe build
# that records its props for the behavior specs.
#
#   runtime/mx-runtime.sh start   # fresh test project copy, probe Datagrid, mxbuild, runtime on :8280
#   runtime/mx-runtime.sh stop
#
# Everything it writes (test project copy, deployment, database, logs) goes to $MXRT_DIR, a folder only
# this script uses. Images must exist locally as mxbuild:<version> and mxruntime:<version>.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$HERE/../../../.." && pwd)"
DATAGRID="$REPO/packages/pluggableWidgets/datagrid-web"
COMPOSE_FILE="$REPO/automation/run-e2e/docker/docker-compose.yml"
MENDIX_VERSION="${MENDIX_VERSION:-11.15.0}"
RT="${MXRT_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/runx-widget-harness}"
RUNTIME_PORT="${MX_RUNTIME_PORT:-8280}"
PROJECT_NAME="${MX_COMPOSE_PROJECT:-runx-widget-harness}"
# docker-compose.yml and m2ee.yml expect the test project at <workspace>/tests/testProject.
PROJECT="$RT/tests/testProject"
MPR="tests/testProject/DataGrid.mpr"

log() { echo "[mx-runtime] $*"; }

docker_cmd() {
    if docker info >/dev/null 2>&1; then
        docker "$@"
    else
        # Socket permission denied in some sessions; the docker group still works through sg.
        sg docker -c "$(printf '%q ' docker "$@")"
    fi
}

compose() {
    MENDIX_VERSION="$MENDIX_VERSION" WORKSPACE="$RT" MPR_PATH="$MPR" RUNTIME_PORT="$RUNTIME_PORT" \
        MODERN_CLIENT=--modern-web-client \
        docker_cmd compose -p "$PROJECT_NAME" -f "$COMPOSE_FILE" "$@"
}

# The containers run as root; hand their files back so the next start can replace them.
restore_ownership() {
    [[ -d "$RT/tests" ]] || return 0
    docker_cmd run --rm -v "$RT:/source" --entrypoint chown "mxbuild:$MENDIX_VERSION" \
        -R "$(id -u):$(id -g)" /source
}

prepare_project() {
    mkdir -p "$RT/dl" "$RT/results"
    if [[ ! -f "$RT/dl/test-project.zip" ]]; then
        local url branch
        url="$(node -p "require('$DATAGRID/package.json').testProject.githubUrl")"
        branch="$(node -p "require('$DATAGRID/package.json').testProject.branchName")"
        log "downloading the test project ($branch)"
        curl -fsSL "$url/archive/refs/heads/$branch.zip" -o "$RT/dl/test-project.zip"
    fi
    # A fresh copy each start: clean model, deployment and database.
    rm -rf "$RT/tests" "$RT/unzip"
    python3 -m zipfile -e "$RT/dl/test-project.zip" "$RT/unzip"
    mkdir -p "$RT/tests"
    mv "$RT"/unzip/* "$PROJECT"
    rmdir "$RT/unzip"

    log "building Datagrid and its probe MPK"
    (cd "$DATAGRID" && pnpm turbo build >/dev/null)
    local mpk
    mpk="$(ls "$DATAGRID"/dist/*/com.mendix.widget.web.Datagrid.mpk | tail -1)"
    mkdir -p "$RT/tmp"
    PROBE_WORK_DIR="$RT/tmp" node "$HERE/make-probe-mpk.mjs" "$mpk" \
        "$PROJECT/widgets/com.mendix.widget.web.Datagrid.mpk" com/mendix/widget/web/datagrid/Datagrid.mjs
}

start() {
    for image in mxbuild mxruntime; do
        docker_cmd image inspect "$image:$MENDIX_VERSION" >/dev/null ||
            { echo "Missing image $image:$MENDIX_VERSION (build it with automation/run-e2e)." >&2; exit 1; }
    done
    stop
    # Another app on the port would answer the readiness check and the specs.
    if (exec 3<>"/dev/tcp/127.0.0.1/$RUNTIME_PORT") 2>/dev/null; then
        echo "Port $RUNTIME_PORT is in use; set MX_RUNTIME_PORT to a free port." >&2
        exit 1
    fi
    prepare_project
    log "mxbuild + mxruntime $MENDIX_VERSION (compose project $PROJECT_NAME)"
    if ! compose up --wait mxruntime >"$RT/results/compose-up.log" 2>&1; then
        tail -30 "$RT/results/compose-up.log" >&2
        compose logs --no-color >"$RT/results/compose.log" 2>&1 || true
        exit 1
    fi
    log "ready: MX_RUNTIME_URL=http://localhost:$RUNTIME_PORT pnpm run test:e2e"
}

stop() {
    compose down --volumes --remove-orphans >/dev/null 2>&1 || true
    restore_ownership
}

case "${1:-}" in
    start) start ;;
    stop) stop && log "stopped" ;;
    *)
        echo "Usage: $0 start|stop" >&2
        exit 1
        ;;
esac
