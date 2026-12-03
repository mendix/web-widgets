# Runtime tests

Tests of our MobX model layer (atoms, stores, gates from `packages/shared/widget-plugin-*`) against a real Mendix
runtime. Test-only harness widgets build the real atoms and stores from real Pluggable Widgets API props and record
what they produce in `window.__harness[name]`. The specs here, Vitest in Node with the Playwright library, open the
harness pages in a real app and read that record.

This is not `e2e`: the script is `test:runtime`, so `pnpm -r run e2e` does not run it.

## Layout

| Path                     | What                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| `lib/contract.ts`        | The `window.__harness[name]` contract every harness widget implements                     |
| `lib/harness.ts`         | `openHarness(page, name)`: the helper specs use                                           |
| `lib/session.ts`         | `openPage(path)`: pages of the run's one browser context (one Mendix session)             |
| `specs/<harness>/`       | Specs against the real app (`test:runtime`)                                               |
| `specs/app/`             | Checks the test app itself: pages, seeded data, data buttons                              |
| `test/`, `fake-harness/` | Tests of the helper against a static page that fakes a harness (`test:helper`, no Mendix) |
| `test-project/`          | The test app's source: `generate.sh` + `model.mdl`                                        |
| `runtime/runtime.sh`     | Starts and stops the app on `automation/run-e2e`'s Docker setup                           |

## Run

```sh
cd automation/runtime-tests
runtime/runtime.sh start                               # about 1 min: generate the app, mxbuild, start
RUNTIME_TESTS_URL=http://localhost:8171 pnpm run test:runtime
runtime/runtime.sh stop
```

`pnpm run test:helper` tests the helper against `fake-harness/` and needs no app.

`RUNTIME_TESTS_URL` has no default: the run fails at once when it is unset.

Both scripts type-check first (`tsc`), because Vitest strips types without checking them.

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
| `waitForSettled(quietMs?, timeoutMs?)`      | Resolves once neither the log nor the props count changed for `quietMs` (default 300 ms)      |
| `reset()`, `snapshot()`, `log()`, `props()` | The contract's own members                                                                    |

Atom and action names are checked against the harness's `atoms` and `actions`; the type parameters give
autocompletion.

Start `next` before the action that causes the change, as above: it only counts values logged after it was called.

### One browser, one session

The global setup starts one Chromium (`chromium.launchServer`) for the run. All spec files run in one worker that keeps
its modules (`isolate: false`), so `lib/session.ts` keeps one browser context for the whole run and every page shares
its cookies: the run uses one Mendix session. The trial runtime allows about 5 concurrent sessions, and sessions survive
runtime restarts. Pages opened with `openPage` close after each test.

The context uses `locale: "en-US"` and `timezoneId: "UTC"`.

## The test app

`test-project/generate.sh <dir>` creates the app from scratch: `mxcli new` (Mendix 11.15.0) plus `model.mdl`. The repo
keeps this script, not the generated project (about 170 MB). `runtime.sh start` runs it on every start, so every run
begins with a fresh model and database.

Module `RuntimeTests`:

- `Category` (`Name`) and `Item` (`Name`, `Amount` decimal, `Date` datetime, `Status` enum `Open`/`Active`/`Closed`,
  reference `Item_Category`).
- 25 items, `Item 01` to `Item 25`, seeded by the after-startup microflow when the app has no items (so a restart does
  not add more). Item N: `Amount` N × 10.5, `Date` 2026-01-01 + N days, `Status` and `Category` by N mod 3
  (0: `Open`, `Category A`; 1: `Active`, `Category B`; 2: `Closed`, `Category C`).
- Pages `DatasourceHarness` (`/p/datasource-harness`) and `ValueHarness` (`/p/value-harness`). Each has a placeholder
  text where its harness widget goes, and buttons:

    | Button (widget name)                             | Microflow                                                    |
    | ------------------------------------------------ | ------------------------------------------------------------ |
    | Add item (`btnAddItem`)                          | `ACT_AddItem`: adds "Added item", Amount 1, Open, Category A |
    | Increase amount of Item 01 (`btnIncreaseAmount`) | `ACT_IncreaseFirstAmount`: Item 01's Amount + 1              |
    | Delete last item (`btnDeleteLast`)               | `ACT_DeleteLastItem`: deletes the item whose Name sorts last |
    | Reset data (`btnReset`)                          | `ACT_ResetData`: deletes everything and seeds again          |

    `ACT_Item_IncreaseAmount($Item)` and `ACT_Item_Delete($Item)` do the same for a given item, for a harness's
    action properties. Specs click a button with `page.locator(".mx-name-btnAddItem").click()`.

- Security: production level with guest access, because the runtime refuses level Off outside development
  (`DTAPMode: T` in `automation/run-e2e/docker/m2ee.yml`). Every visitor is an anonymous user with full rights on
  `Item` and `Category`. Strict mode is off, so specs can read and change data in the page with `mx.data`
  (`specs/app/test-app.spec.ts` does).
- Java version 21: the Docker images run JDK 21; a new 11.15 project targets 25 and fails to compile.

### Adding a harness widget

The harness widgets (`packages/test-harness/*-web`) do not exist yet; the pages show a placeholder. To add one:

1. Build its MPK and copy it to `${XDG_CACHE_HOME:-~/.cache}/tim-runtime-tests/widgets/` (or point
   `RUNTIME_TESTS_WIDGETS` at a folder of MPKs). `generate.sh` copies every `*.mpk` there into the project's
   `widgets/` folder before it applies `model.mdl`, and mxbuild runs `mx update-widgets` before building.
2. In `model.mdl`, replace the page's `harnessPlaceholder` text with the widget, e.g.
   `pluggablewidget '<widget id>' datasourceHarness (name: 'datasource', ...)`; see mxcli's `custom-widgets` skill
   for the property syntax.
3. `runtime/runtime.sh stop && runtime/runtime.sh start`.

## Runtime

`runtime/runtime.sh start|stop|status` runs the app with `automation/run-e2e/docker/docker-compose.yml` (images
`mxbuild:11.15.0` and `mxruntime:11.15.0`, which must exist locally; build them with `automation/run-e2e`).

| Setting         | Default                                         | Override         |
| --------------- | ----------------------------------------------- | ---------------- |
| Compose project | `tim-runtime-tests`                             |                  |
| App port        | 8171                                            | `APP_PORT`       |
| Admin port      | 8271 (published; see below)                     | `ADMIN_PORT`     |
| Files           | `${XDG_CACHE_HOME:-~/.cache}/tim-runtime-tests` | `RT_DIR`         |
| Mendix version  | 11.15.0                                         | `MENDIX_VERSION` |

`start` refuses to run when the compose project is already running or either port is in use. It waits until the app
answers on `/`, and on failure writes `results/compose.log` and tears the containers down. Logs: `results/` under the
files folder (`generate.log`, `compose-up.log`, `runtime.log`). The containers run as root; `stop` hands their files
back to you.

The admin port is published, but the runtime's admin API listens only inside the container (run-e2e's `m2ee.yml`
sets no admin listen address), so it is not reachable from the host yet.
