#!/usr/bin/env bash
# Runs the runtime-tests Mendix app (test-app/) on automation/run-e2e's Docker setup.
#
#   runtime/runtime.sh start [--fresh]   # generate the app (or reuse the cached one), mxbuild, start mxruntime, wait
#                                        # until it serves pages; --fresh always generates it
#   runtime/runtime.sh stop
#   runtime/runtime.sh status
#   runtime/runtime.sh images [--force]     # build mxbuild/mxruntime:<MENDIX_VERSION> from automation/run-e2e's Dockerfiles
#   runtime/runtime.sh test [vitest args]   # start (unless running), run the specs, stop (only if it started the app)
#   runtime/runtime.sh ui [vitest args]     # same, but in the Vitest UI (each test separately, rerun one); Ctrl+C ends
#
# Each start has a fresh database; the generated app is reused while its inputs are unchanged (see prepare_project).
# Everything it writes goes to $RT_DIR.
# A second instance takes its own APP_PORT, ADMIN_PORT, RT_DIR and RUNTIME_TESTS_PROJECT (compose project name).
# Images mxbuild:<version> and mxruntime:<version> are built from automation/run-e2e's Dockerfiles when missing.
# `start` builds the harness widgets (packages/test-harness/*) into $RUNTIME_TESTS_WIDGETS (default $RT_DIR/widgets).
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$HERE/../../.." && pwd)"
COMPOSE_FILE="$REPO/automation/run-e2e/docker/docker-compose.yml"
MENDIX_VERSION="${MENDIX_VERSION:-11.15.0}"
RT_DIR="${RT_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/tim-runtime-tests}"
APP_PORT="${APP_PORT:-8171}"
ADMIN_PORT="${ADMIN_PORT:-8271}"
PROJECT_NAME="${RUNTIME_TESTS_PROJECT:-tim-runtime-tests}"
export RUNTIME_TESTS_WIDGETS="${RUNTIME_TESTS_WIDGETS:-$RT_DIR/widgets}"
# docker-compose.yml and m2ee.yml expect the project at <workspace>/tests/testProject.
PROJECT="$RT_DIR/tests/testProject"
MPR="tests/testProject/RuntimeTests.mpr"
URL="http://localhost:$APP_PORT"

log() { echo "[runtime-tests] $*"; }

docker_cmd() {
    if docker info >/dev/null 2>&1; then
        docker "$@"
    else
        # Some sessions get "permission denied" on the socket; the docker group still works through sg.
        sg docker -c "$(printf '%q ' docker "$@")"
    fi
}

compose() {
    MENDIX_VERSION="$MENDIX_VERSION" WORKSPACE="$RT_DIR" MPR_PATH="$MPR" RUNTIME_PORT="$APP_PORT" \
        ADMIN_PORT="$ADMIN_PORT" MODERN_CLIENT=--modern-web-client \
        docker_cmd compose -p "$PROJECT_NAME" -f "$COMPOSE_FILE" -f "$HERE/compose.ports.yml" "$@"
}

running() {
    [[ -n "$(compose ps --quiet mxruntime 2>/dev/null)" ]]
}

port_in_use() {
    (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null
}

# The containers run as root; hand their files back so the next start can replace them.
restore_ownership() {
    if [[ -d "$RT_DIR/tests" || -d "$RT_DIR/results" ]]; then
        docker_cmd run --rm -v "$RT_DIR:/source" --entrypoint chown "mxbuild:$MENDIX_VERSION" \
            -R "$(id -u):$(id -g)" /source/tests /source/results 2>/dev/null || true
    fi
}

wait_for_app() {
    local deadline=$((SECONDS + 300))
    until [[ "$(curl -s -o /dev/null -w '%{http_code}' "$URL/")" == 200 ]]; do
        if ((SECONDS > deadline)); then
            echo "The app did not serve $URL/ within 300 s; see $RT_DIR/results/runtime.log" >&2
            return 1
        fi
        sleep 2
    done
}

has_image() {
    docker_cmd image inspect "$1:$MENDIX_VERSION" >/dev/null 2>&1
}

# Builds the images the way automation/run-e2e does (lib/docker-utils.mjs): same Dockerfiles, tags and build arg.
# Without --force an image that already exists is kept.
build_images() {
    local force=0
    [[ "${1:-}" == "--force" ]] && force=1
    local docker_dir="$REPO/automation/run-e2e/docker"
    for image in mxbuild mxruntime; do
        if [[ $force -eq 0 ]] && has_image "$image"; then
            log "image $image:$MENDIX_VERSION exists"
            continue
        fi
        log "building image $image:$MENDIX_VERSION (downloads Mendix; takes a while the first time)"
        docker_cmd build --file "$docker_dir/$image.Dockerfile" --build-arg "MENDIX_VERSION=$MENDIX_VERSION" \
            --tag "$image:$MENDIX_VERSION" "$docker_dir"
    done
}

# Generates the app inside the mxbuild image: its Linux MxBuild makes the project exactly $MENDIX_VERSION on any
# host. On macOS, mxcli would otherwise use the Studio Pro installed there, whose build may differ (an alpha, say).
generate_app() {
    local mxcli="$1" employee_db="$2"
    docker_cmd run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp/home \
        -e MXCLI=/opt/mxcli/mxcli -e RUNTIME_TESTS_WIDGETS=/widgets -e MENDIX_VERSION="$MENDIX_VERSION" \
        -e GENERATE_SKIP_FIX=1 -e EMPLOYEE_DB_MPR=/employee-db/EmployeeDB_Main.mpr \
        -v "$HERE/../test-app:/test-app:ro" -v "$RUNTIME_TESTS_WIDGETS:/widgets:ro" \
        -v "$mxcli:/opt/mxcli/mxcli:ro" -v "$employee_db:/employee-db/EmployeeDB_Main.mpr:ro" \
        -v "$RT_DIR/tests:/out" \
        --entrypoint bash "mxbuild:$MENDIX_VERSION" -c '
            set -euo pipefail
            # mxcli looks for MxBuild in ~/.mxcli/mxbuild/<version>; the image has it unpacked in /tmp/mxbuild.
            mkdir -p "$HOME/.mxcli/mxbuild"
            ln -s /tmp/mxbuild "$HOME/.mxcli/mxbuild/$MENDIX_VERSION"
            /test-app/generate.sh /out/testProject'
    python3 -I "$HERE/../test-app/fix-association-ref.py" "$PROJECT/RuntimeTests.mpr" \
        RuntimeTests.Item_Category RuntimeTests.Item RuntimeTests.Category
}

# A hash of everything the generated project depends on: the model and the scripts that apply it, the mxcli and
# Mendix versions, the EmployeeDB module version, and the harness widgets' XML (their properties decide what the
# pages can bind). Widget code is not part of it: the fresh MPKs are copied into the project on every start.
project_key() {
    local mxcli_version
    mxcli_version="$("$MXCLI_LINUX" --version 2>/dev/null | head -1 || echo unknown)"
    python3 -I - "$MENDIX_VERSION" "$mxcli_version $MXCLI_LINUX" "$("$HERE/../test-app/employee-db.sh" version)" \
        "$HERE/../test-app/model.mdl" "$HERE/../test-app/generate.sh" "$HERE/../test-app/fix-association-ref.py" \
        "$REPO"/packages/test-harness/*-harness-web/src/*.xml <<'PY'
import hashlib, sys
h = hashlib.sha256()
for value in sys.argv[1:4]:
    h.update(value.encode() + b"\0")
for path in sys.argv[4:]:
    h.update(path.rsplit("/", 1)[-1].encode() + b"\0")
    with open(path, "rb") as f:
        h.update(f.read() + b"\0")
print(h.hexdigest()[:16])
PY
}

# Puts the test app in $PROJECT: a copy of the cached project when nothing it depends on changed, else a newly
# generated one, which then replaces the cache. RUNTIME_TESTS_REGENERATE=1 (or `start --fresh`) skips the cache.
# The database is new on every start either way.
prepare_project() {
    local key cache_root cached
    key="$(project_key)"
    cache_root="$RT_DIR/project-cache"
    cached="$cache_root/$key/testProject"
    if [[ -z "${RUNTIME_TESTS_REGENERATE:-}" && -f "$cached/RuntimeTests.mpr" ]]; then
        log "reusing the generated app (cache $key; RUNTIME_TESTS_REGENERATE=1 rebuilds it)"
        cp -R "$cached" "$PROJECT"
        cp "$RUNTIME_TESTS_WIDGETS"/*.mpk "$PROJECT/widgets/"
        return
    fi
    local employee_db
    employee_db="$("$HERE/../test-app/employee-db.sh" fetch)"
    log "generating the app in $PROJECT (in mxbuild:$MENDIX_VERSION)"
    generate_app "$MXCLI_LINUX" "$employee_db" >"$RT_DIR/results/generate.log" 2>&1 ||
        { tail -30 "$RT_DIR/results/generate.log" >&2; exit 1; }
    rm -rf "$cache_root"
    mkdir -p "$cache_root/$key"
    cp -R "$PROJECT" "$cached"
}

start() {
    if [[ "${1:-}" == "--fresh" ]]; then
        export RUNTIME_TESTS_REGENERATE=1
    fi
    if ! has_image mxbuild || ! has_image mxruntime; then
        build_images
    fi
    MXCLI_LINUX="$("$HERE/../test-app/mxcli.sh" linux)"
    MXCLI_LINUX="$(python3 -I -c 'import os, sys; print(os.path.realpath(sys.argv[1]))' "$MXCLI_LINUX")"
    if running; then
        echo "Already running (compose project $PROJECT_NAME); run '$0 stop' first." >&2
        exit 1
    fi
    for port in "$APP_PORT" "$ADMIN_PORT"; do
        if port_in_use "$port"; then
            echo "Port $port is in use; refusing to start (set APP_PORT / ADMIN_PORT to free ports)." >&2
            exit 1
        fi
    done
    # Clear what an earlier run left behind (stopped containers, root-owned files).
    compose down --volumes --remove-orphans >/dev/null 2>&1 || true
    restore_ownership
    rm -rf "$RT_DIR/tests" "$RT_DIR/results"
    mkdir -p "$RT_DIR/tests" "$RT_DIR/results" "$RUNTIME_TESTS_WIDGETS"

    log "building the harness widgets"
    rm -f "$RUNTIME_TESTS_WIDGETS"/*.mpk
    (cd "$REPO" && pnpm turbo build --filter=@mendix/datasource-harness-web --filter=@mendix/value-harness-web) \
        >"$RT_DIR/results/build-harness.log" 2>&1 || { tail -30 "$RT_DIR/results/build-harness.log" >&2; exit 1; }
    cp "$REPO"/packages/test-harness/{datasource,value}-harness-web/dist/*/*.mpk "$RUNTIME_TESTS_WIDGETS/"

    prepare_project

    log "mxbuild + mxruntime $MENDIX_VERSION (compose project $PROJECT_NAME, app $APP_PORT, admin $ADMIN_PORT)"
    if ! compose up --wait mxruntime >"$RT_DIR/results/compose-up.log" 2>&1; then
        tail -30 "$RT_DIR/results/compose-up.log" >&2
        compose logs --no-color >"$RT_DIR/results/compose.log" 2>&1 || true
        stop
        exit 1
    fi
    if ! wait_for_app; then
        compose logs --no-color >"$RT_DIR/results/compose.log" 2>&1 || true
        stop
        exit 1
    fi
    log "ready: RUNTIME_TESTS_URL=$URL pnpm run test:runtime:running"
}

stop() {
    compose down --volumes --remove-orphans >/dev/null 2>&1 || true
    restore_ownership
}

status() {
    if running; then
        log "running (compose project $PROJECT_NAME): $URL, admin port $ADMIN_PORT"
        log "GET $URL/ -> $(curl -s -o /dev/null -w "%{http_code}" "$URL/")"
    else
        log "not running"
        return 3
    fi
}

# One command for a full run. An app that is already running is used and left running.
# $1: "run" (pnpm run test:runtime) or "ui" (Vitest UI, stays open until Ctrl+C); the rest goes to Vitest.
run_tests() {
    local mode="$1" started=0
    shift
    if running; then
        log "using the running app at $URL"
    else
        start
        started=1
        # Stop the app this run started, also when the specs fail or the run is interrupted.
        trap 'log "stopping the app"; stop' EXIT
    fi
    local rc=0
    if [[ "$mode" == "ui" ]]; then
        (cd "$HERE/.." && pnpm exec tsc -p tsconfig.json &&
            RUNTIME_TESTS_URL="$URL" pnpm exec vitest --watch --ui --open --config vitest.config.ts "$@") || rc=$?
    else
        (cd "$HERE/.." && RUNTIME_TESTS_URL="$URL" pnpm run test:runtime:running "$@") || rc=$?
    fi
    if [[ $started -eq 1 ]]; then
        trap - EXIT
        log "stopping the app"
        stop
    fi
    return "$rc"
}

case "${1:-}" in
    start)
        shift
        start "$@"
        ;;
    images)
        shift
        build_images "$@"
        ;;
    test)
        shift
        run_tests run "$@"
        ;;
    ui)
        shift
        run_tests ui "$@"
        ;;
    stop) stop && log "stopped" ;;
    status) status ;;
    *)
        echo "Usage: $0 start|stop|status|images [--force]|test|ui [vitest args]" >&2
        exit 1
        ;;
esac
