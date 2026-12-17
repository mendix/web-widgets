# Runtime tests

Tests of our MobX model layer (atoms, stores, gates from `packages/shared/widget-plugin-*`) against a real Mendix
runtime. Test-only harness widgets build the real atoms and stores from real Pluggable Widgets API props and record
what they produce in `window.__harness[name]`. The specs here, Vitest in Node with the Playwright library, open the
harness pages in a real app and read that record.

This is not `e2e`: the script is `test:runtime`, so `pnpm -r run e2e` does not run it. The package has no `test` script,
so the `test` that CI runs for every package skips it.

## Layout

| Path                     | What                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| `lib/contract.ts`        | The `window.__harness[name]` contract every harness widget implements                     |
| `lib/harness.ts`         | `openHarness(page, name)`: the helper specs use                                           |
| `lib/session.ts`         | `openPage(path)`: pages of the run's one browser context (one Mendix session)             |
| `specs/<harness>/`       | Specs against the real app (`test:runtime`)                                               |
| `specs/app/`             | Checks the test app itself: pages, seeded data, data buttons                              |
| `test/`, `fake-harness/` | Tests of the helper against a static page that fakes a harness (`test:helper`, no Mendix) |
| `test-app/`              | The test app's source: `generate.sh`, `model.mdl`, `employee-db.sh` (module version)      |
| `runtime/runtime.sh`     | Starts and stops the app on `automation/run-e2e`'s Docker setup                           |

## Run

One command: starts the app (unless it is already running), runs the specs, and stops the app it started, also when
specs fail. Arguments go to Vitest, for example a spec file or `-t "<test name>"`.

```sh
cd automation/runtime-tests
pnpm run test:runtime
```

It needs Docker images `mxbuild:<version>` and `mxruntime:<version>` (default 11.15.0, `MENDIX_VERSION` overrides).
`pnpm run test:runtime` and `runtime/runtime.sh start` build a missing one from `automation/run-e2e/docker`'s
Dockerfiles, the same way `automation/run-e2e` does. To build them ahead of time: `pnpm run build:images` (`-- --force` rebuilds).
The first build downloads Mendix and takes a while; the images are about 2–3 GB each. The test app is generated inside the `mxbuild:<version>` image, so its MxBuild stamps the project with exactly
`MENDIX_VERSION` on any host (on macOS, `mxcli new` would otherwise use whatever Studio Pro is installed, alpha
builds included). The host needs `python3` for one fix-up step after generation, and the container needs a Linux
`mxcli` that can read `test-app/model.mdl`:

- On Linux: `$MXCLI` if set, else `mxcli` on `PATH`; when that is missing or too old, the tested release
  (`MXCLI_TAG` in `test-app/mxcli.sh`) is downloaded from GitHub into `~/.cache/tim-runtime-tests-tools/mxcli/<tag>/`.
- On macOS: the Linux build of the tested release is downloaded into that cache. Your own `mxcli` is not used or
  replaced.
- `pnpm run check:mxcli` checks the `mxcli` on `PATH`; `pnpm run mxcli:install` downloads the tested release for this
  machine ahead of time (`-- --force` downloads it again).

Every start has a fresh database, but the generated app is reused: it is cached under a hash of what it is made from
(`test-app/model.mdl` and the scripts that apply it, the `mxcli` and Mendix versions, the EmployeeDB module version,
the harness widgets' XML), and only regenerated when one of those changes. The newly built widget MPKs are copied
into it on every start. To force a new one: `runtime/runtime.sh start --fresh` or `RUNTIME_TESTS_REGENERATE=1 pnpm run test:runtime`.

To see each test separately, rerun single tests or files, and read their errors in a browser:

```sh
pnpm run test:ui        # starts the app if needed, opens the Vitest UI, reruns on file changes; Ctrl+C stops both
```

Step by step, keeping the app up between runs:

```sh
cd automation/runtime-tests
runtime/runtime.sh start                               # about 1 min: build the harnesses, generate the app, mxbuild, start
RUNTIME_TESTS_URL=http://localhost:8171 pnpm run test:runtime:running
runtime/runtime.sh stop
```

`pnpm run test:helper` tests the helper against `fake-harness/` and needs no app.

`RUNTIME_TESTS_URL` has no default: the run fails at once when it is unset.

The global setup also fails at once when the app does not hold the 25 seeded items unchanged (`lib/seed-check.ts`), so
data changed with the pages' buttons is not reported as failing specs. Press Reset data or start a fresh app. The check
opens the run's Mendix session; the specs' browser context reuses its cookies.

`test:helper` and `test:runtime:running` type-check first (`tsc`), because Vitest strips types without checking them.

## The contract

```ts
window.__harness[name] = {
    ready: boolean,
    atoms: string[],                 // names of the atoms it records
    actions: string[],               // names of the store actions it offers
    log: { seq: number; t: number; atom: string; value: unknown }[], // a new entry each time an atom's value changes (JSON-safe)
    props: number,                   // number of props updates received from Mendix
    snapshot(): Record<string, unknown>,
    call(action: string, ...args: unknown[]): unknown,
    reset(): void                    // clears the log, keeps state
}
```

Each page hosts one harness and sets its `name` through a widget property.

## Writing a spec

```ts
import { expect, test } from "vitest";
import { openHarness } from "../../lib/harness.ts";
import { openPage } from "../../lib/session.ts";

test("limit is applied", async () => {
    const page = await openPage("/p/datasource-harness");
    const harness = await openHarness<"itemCount" | "limit", "setLimit">(page, "datasource");
    const itemCount = harness.next("itemCount", count => count === 5);
    await harness.call("setLimit", 5);
    expect(await itemCount).toBe(5);
});
```

| Helper                                      | Does                                                                                          |
| ------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `openHarness(page, name, { timeoutMs })`    | Waits for `ready` (default 30 s; the first page open of a run is slow), then wraps it         |
| `call(action, ...args)`                     | Runs a store action in the page; awaits a returned promise; rejects unknown actions           |
| `latest(atom)`                              | The atom's last logged value, or its `snapshot()` value when the log has none (after `reset`) |
| `history(atom)`                             | The atom's logged values, oldest first                                                        |
| `next(atom, predicate?, timeoutMs?)`        | The first value logged after the call that matches; earlier values never count                |
| `waitFor(atom, predicate, timeoutMs?)`      | The current value once it matches: at once if `latest` matches, else when a match is logged   |
| `waitForSettled(quietMs?, timeoutMs?)`      | Resolves once neither the log nor the props count changed for `quietMs` (default 300 ms)      |
| `reset()`, `snapshot()`, `log()`, `props()` | The contract's own members                                                                    |

Atom and action names are checked against the harness's `atoms` and `actions`; the type parameters give
autocompletion.

Start `next` before the action that causes the change, as above: it only counts values logged after it was called.
To wait for a state that may already be there (the first load), use `waitFor`: `latest` followed by `next` misses a
value logged between the two.

`lib/xas.ts` counts the page's `/xas/` requests. A spec that shows that an action does nothing pairs it with a positive
control (an action that does something, seen within the same wait) rather than resting on a fixed wait.

### One browser, one session

The global setup starts one Chromium (`chromium.launchServer`) for the run. All spec files run in one worker that keeps
its modules (`isolate: false`), so `lib/session.ts` keeps one browser context for the whole run and every page shares
its cookies: the run uses one Mendix session. Pages opened with `openPage` close after each test.

The trial runtime refuses a 6th concurrent session ("Maximum number of sessions exceeded" in `runtime.log`; pages then
open but their data never loads). A session outlives its browser, so the global teardown logs the run's session out
(`endMendixSession`, with the cookies `openPage` saves). Measured on 11.15: without the logout each of three runs added one session; with it, a fresh app had one session after
the first run (where it comes from is not known) and still only that one after three more runs. `runtime/sessions.sh` prints the runtime's sessions (admin API, asked inside the
container). `runtime.sh stop && runtime.sh start` clears them.

The context uses `locale: "en-US"` and `timezoneId: "UTC"`.

## The test app

`test-app/generate.sh <dir>` creates the app from scratch: `mxcli new` (Mendix 11.15.0), the EmployeeDB module (below)
and `model.mdl`. The repo keeps this script, not the generated project (about 170 MB). `runtime.sh start` runs it when
the cached app is out of date (see Run); every start has a fresh database.

Module `RuntimeTests`:

- `Category` (`Name`) and `Item` (`Name`, `Amount` decimal, `Date` datetime, `Status` enum `Open`/`Active`/`Closed`,
  reference `Item_Category`).
- 25 items, `Item 01` to `Item 25`, seeded by the after-startup microflow when the app has no items (so a restart does
  not add more). Item N: `Amount` N × 10.5, `Date` 2026-01-01 + N days, `Status` and `Category` by N mod 3
  (0: `Open`, `Category A`; 1: `Active`, `Category B`; 2: `Closed`, `Category C`).
- Page `DatasourceHarness` (`/p/datasource-harness`): a data view over a new non-persistent `PagingState` (Integer
  `Page`, `TotalCount`, `ItemCount`, `SelectionChanges`) holding the datasource harness `datasource`: Items sorted by
  Name, page size 10, paging buttons, multi selection with select all, `itemName`/`itemAmount`, `onClick`
  `ACT_Item_IncreaseAmount`, `onSelectionChange` counting into `SelectionChanges`, `dynamicPage` = `Page`,
  `totalCountValue` = `TotalCount`, `dynamicItemCount` = `ItemCount`. A text (`stateText`) shows the four values.
  Its button Set page attribute to 3 (`btnSetPage3`) runs `ACT_PagingState_SetPage3`, which sets `Page` to 3 the way
  app logic outside the grid would. `dynamicPageSize` is not bound: with it set, the initial page size is 0 until the
  attribute holds a size (`paginationConfig`), which would change every paging spec.
- Page `DatasourceHarnessPage3` (`/p/datasource-harness-page3`): the same page, but its data view object comes from
  `DS_PagingStatePage3` and already has `Page` = 3 when the page opens.
- Page `DatasourceHarnessPageSize` (`/p/datasource-harness-page-size`): the same harness, with `dynamicPageSize` =
  `PageSize` bound as well (empty when the page opens). Its button Set page size attribute to 5 (`btnSetPageSize5`)
  runs `ACT_PagingState_SetPageSize5`. Page `DatasourceHarnessPageSize5` (`/p/datasource-harness-page-size-5`) is the
  same, but its data view object comes from `DS_PagingStatePageSize5` and already has `PageSize` = 5.
- Page `ValueHarness` (`/p/value-harness`): a data view over a new non-persistent `ValueState` (`Text` "hello",
  `Number` 1.5, `Status` Open, `ActionRuns`) holding the value harness `value`: the three attributes, expression
  `Text + ' / ' + toString(Number)`, action counting into `ActionRuns`, `items` = Items sorted by Name with
  Name/Amount/Date/Status, reference `Item_Category`, options = Categories with caption Name.
- The harness pages have these buttons:

    | Button (widget name)                             | Microflow                                                    |
    | ------------------------------------------------ | ------------------------------------------------------------ |
    | Add item (`btnAddItem`)                          | `ACT_AddItem`: adds "Added item", Amount 1, Open, Category A |
    | Increase amount of Item 01 (`btnIncreaseAmount`) | `ACT_IncreaseFirstAmount`: Item 01's Amount + 1              |
    | Delete last item (`btnDeleteLast`)               | `ACT_DeleteLastItem`: deletes the item whose Name sorts last |
    | Reset data (`btnReset`)                          | `ACT_ResetData`: deletes everything and seeds again          |

    `ACT_Item_IncreaseAmount($Item)` and `ACT_Item_Delete($Item)` do the same for a given item, for a harness's
    action properties. Specs click a button with `page.locator(".mx-name-btnAddItem").click()`. The microflows commit
    and delete with "refresh in client", so the harness data sources on the page reload and the harness values change.
    Only `specs/app/test-app.spec.ts` presses them, and it ends with Reset data.

- Page `EmployeeHarness` (`/p/employee-harness`): the datasource harness `employees` over `EmployeeDB.Employee`
  sorted by `_id`, page size 10, `itemName` = `first_name`, `itemAmount` = `children`. No data view, selection or
  buttons. `specs/datasource/employees.spec.ts` reads it.
- Security: production level with guest access, because the runtime refuses level Off outside development
  (`DTAPMode: T` in `automation/run-e2e/docker/m2ee.yml`). Every visitor is an anonymous user with full rights on
  `Item` and `Category`, and has the module role `EmployeeDB.User`, which the module grants full rights on its
  entities. Strict mode is off, so specs can read and change data in the page with `mx.data`
  (`specs/app/test-app.spec.ts` does).
- Java version 21: the Docker images run JDK 21; a new 11.15 project targets 25 and fails to compile.

### The EmployeeDB module

The app also holds the `EmployeeDB` module of [mendix/testProjects](https://github.com/mendix/testProjects) (branch
`employee-db-main`, project `EmployeeDB_Main.mpr`): entities `Employee`, `Company`, `Country`, `Role` and `Snapshot`,
data snapshots as JSON, and microflows that load one (`AC_SetupEmployeeDB`, `DS_Employee`; `ARG_Snapshot` picks the
snapshot). `automation/snapshot-generator` makes the snapshots.

- The module is not in this repo. `test-app/employee-db.sh` pins its version (`EMPLOYEE_DB_TAG`, now
  `employee-db-v0.8.0`, and the SHA-256 of the project file at that tag) and downloads `EmployeeDB_Main.mpr` (8 MB)
  into `~/.cache/tim-runtime-tests-tools/employee-db/<tag>/` when the app is generated. `generate.sh` exports the
  module from it (`mxcli marketplace package`, which runs Mendix's `mx create-module-package`) and installs the
  package into the new app (`mxcli marketplace install --file`), before `model.mdl`.
- The source project is Mendix 10.6. `mx convert` of 11.15 refuses that version, but its `create-module-package`
  exports the module from it, and the 11.15 app with the module has no `mx check` errors. `mxcli` allows the
  version mismatch only with `--mxbuild-path`, so `generate.sh` passes the 11.15 `mx` there.
- `model.mdl` replaces the module's `ARG_Snapshot` so it returns `JSON_SNAPSHOT_SMALL` (10 countries, 20 companies,
  20 roles, 50 employees) instead of the large snapshot, and the after-startup microflow calls
  `EmployeeDB.AC_SetupEmployeeDB`. That took about 0.3 s at startup. The setup does nothing when the snapshot is
  already loaded.
- To bump the module: set `EMPLOYEE_DB_TAG` and `EMPLOYEE_DB_SHA256` in `test-app/employee-db.sh` (a download with
  another checksum is refused, and the message prints the checksum it got). Both are part of the app's cache key, so
  the next start generates the app again. Then update the expected values in `specs/datasource/employees.spec.ts`
  from the new small snapshot (`mxcli -p EmployeeDB_Main.mpr -c "describe microflow EmployeeDB.JSON_SNAPSHOT_SMALL"`
  prints it).

### Harness widgets

Each harness page shows, under the status line, the harness's current values as JSON grouped by section and the
newest 10 changes (atom, what changed, time); a changed value flashes briefly. The panel shows what the recorder
logged and reads no model value itself. The widgets' `showValues` property (default on) turns it off.

`runtime.sh start` builds `@mendix/datasource-harness-web` and `@mendix/value-harness-web` and copies their MPKs to
`$RUNTIME_TESTS_WIDGETS` (default `${XDG_CACHE_HOME:-~/.cache}/tim-runtime-tests/widgets/`); `generate.sh` refuses to
run without them, copies them into the project's `widgets/` before it applies `model.mdl`, and mxbuild runs
`mx update-widgets`. To change a harness's props, edit its page in `model.mdl` (`mxcli widget describe
datasourceharness -p <project>` lists the properties) and restart.

`test-app/fix-association-ref.py` works around an mxcli bug: for the value harness's `categoryRef` (an association
property linked to the `items` data source), `mxcli exec` stores the path step's destination as `Item`, not `Category`,
and `mx check` reports CE8812. The script rewrites that one value in the project's units and their hashes;
`generate.sh` runs it after `model.mdl` and fails if there is nothing to fix (then mxcli is fixed and the script can go).

## Runtime

`runtime/runtime.sh start|stop|status` runs the app with `automation/run-e2e/docker/docker-compose.yml` (images
`mxbuild:11.15.0` and `mxruntime:11.15.0`, which must exist locally; build them with `automation/run-e2e`).

| Setting         | Default                                         | Override                |
| --------------- | ----------------------------------------------- | ----------------------- |
| Compose project | `tim-runtime-tests`                             | `RUNTIME_TESTS_PROJECT` |
| App port        | 8171                                            | `APP_PORT`              |
| Admin port      | 8271 (published; see below)                     | `ADMIN_PORT`            |
| Files           | `${XDG_CACHE_HOME:-~/.cache}/tim-runtime-tests` | `RT_DIR`                |
| Mendix version  | 11.15.0                                         | `MENDIX_VERSION`        |

`start` refuses to run when the compose project is already running or either port is in use. It waits until the app
answers on `/`, and on failure writes `results/compose.log` and tears the containers down. Logs: `results/` under the
files folder (`generate.log`, `compose-up.log`, `runtime.log`). The containers run as root; `stop` hands their files
back to you.

A second instance needs all four of its own: for example `APP_PORT=8170 ADMIN_PORT=8270
RUNTIME_TESTS_PROJECT=tim-runtime-tests-suite RT_DIR=~/.cache/tim-runtime-tests-suite runtime/runtime.sh start`. Use one
to run the suite while someone works with the data of the other. `runtime/sessions.sh` reads `RUNTIME_TESTS_PROJECT`
too.

The admin port is published, but the runtime's admin API listens only inside the container (run-e2e's `m2ee.yml`
sets no admin listen address), so it is not reachable from the host yet.
