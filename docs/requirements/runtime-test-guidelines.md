# Runtime Test Guidelines

Runtime tests check our model layer (stores, atoms, gates, services, controllers) against a **real Mendix runtime**. A test-only harness widget (`packages/test-harness/`) builds the real models from the props the runtime gives it and records every value they produce. A Vitest spec in Node drives the app with Playwright and asserts on that record.

Setup and commands: `automation/runtime-tests/README.md`.

## The rule

**If the code reads or writes a Mendix value, test it on the runtime.** That covers anything that touches `ListValue`, `EditableValue`, `DynamicValue`, `ActionValue`, `ListAttributeValue`, `ListExpressionValue`, `ListWidgetValue`, `SelectionSingleValue`, `SelectionMultiValue`, the filter builders, or props that come through a gate (`GateProvider`, `DerivedPropsGate`, `MappedGate`).

A unit test with builders from `@mendix/widget-plugin-test-utils` only checks the model against the builder, and the builder is our guess of what the runtime does. When the guess is wrong, the unit test and the code agree, and both are wrong. Known examples, seen on Mendix 11.15 (#2580): setting an equal filter or sort order again publishes nothing; `setSortOrder(undefined)` restores the data source's own order instead of clearing it; a slow request keeps the previous items and parameters while `loading`; a load drops selected objects the list no longer holds, and selecting an object outside the list throws. Builders do none of these.

## Pick the layer

| The code or behavior                                                                                                              | Layer                      | Where                                                |
| --------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ---------------------------------------------------- |
| A store, atom, gate, service or controller that reads or writes a Mendix value, or reacts to new props                            | **Runtime**                | `automation/runtime-tests/specs/<harness>/*.spec.ts` |
| A small pure piece with no Mendix value: a parser, formatter, comparator, reducer, date or number math, a mapping from plain data | Unit (Jest)                | `src/**/__tests__/*.spec.ts`                         |
| What the browser does: size, position, scrolling, focus, keyboard, canvas, pointer, observers, accessibility                      | Component (Vitest browser) | `component-tests/*.spec.tsx`                         |
| The finished widget on a real page, as a user uses it                                                                             | E2E (Playwright)           | `e2e/*.spec.js`                                      |

"Small" means you can state the input and the expected output as plain values, without a builder. If the test needs a `ListValueBuilder`, an `EditableValueBuilder` or a mocked gate to set up, it is not small: it belongs on the runtime.

Split code to fit: pull the pure part (for example "all items are present" from `offset` and `hasMoreItems`) into a function and unit test it; test the atom that feeds it from the data source on the runtime.

## Writing a runtime spec

```ts
import { expect, test } from "vitest";
import { openDatasourceHarness } from "./open.ts";

test("setPage(1) moves to offset 10 and keeps 25 items in total", async () => {
    const { harness } = await openDatasourceHarness();
    const offset = harness.next("offset", value => value === 10, 15_000);

    await harness.call("setPage", 1);

    expect(await offset).toBe(10);
    await harness.waitForSettled();
    expect(await harness.snapshot()).toMatchObject({ itemCount: 10, totalCount: 25, currentPage: 1 });
});
```

- Put the spec in `automation/runtime-tests/specs/<harness>/`. Each folder has an `open.ts` that opens the harness page, waits for the first load, and types the harness's atom and action names.
- Test the model through a harness widget. If the atom or action you need isn't there, add it to the harness in `packages/test-harness/` and restart the app. Never import the model into the spec.
- Drive changes through the harness (`call`) or through the app: its buttons and microflows, or `mx.data` get/set/commit in the page. Don't fake the runtime's answers.
- Start `next` before the action that causes the change; it only counts values logged after it was called. Use `waitFor` for a state that may already be there, and `waitForSettled` before you read several atoms at once.
- A test that something does **not** happen must not rest on a wait alone. Pair it with a positive control (the same action with a different value changes something within the same wait), or count the data requests with `countXasRequests` from `lib/xas.ts`.
- Assert the full history when the order matters (`history(atom)`), for example "never showed an old value".
- Derive expected values from the seeded data (25 items `Item 01` to `Item 25` in 3 categories; see the README), not from the code under test.
- Don't assert on `loading` for fast requests: the client publishes it only for requests slower than roughly 50 to 100 ms.

Helpers and the harness contract: "Writing a spec" in the README.

## Before you hand in a test

The two edits from "Testing" in `AGENTS.md` still apply: break the behavior and the test must fail; change only the internals and it must still pass. For a runtime spec, break it in the model (a wrong default, a reaction removed), restart the app so the harness picks it up, run the spec, and revert.

## Existing unit tests of models

Unit tests that already check stores, atoms or gates with builders move to runtime specs over time:

- When you change a model, move its unit tests that set up Mendix values with builders to runtime specs in the same PR, and delete the unit tests they replace. Keep the unit tests of the small pure parts.
- Don't add new builder-based unit tests for a model, even next to old ones.
- A moved test must still pass the two edits in "Before you hand in a test".

## Known runtime differences

When the runtime does something our model doesn't expect, keep the spec as `test.fails(...)` with a comment saying what the runtime does. Fixing the model turns it into `test(...)`. Don't change a builder in `widget-plugin-test-utils` to hide the difference; change it to match the runtime, and say which runtime spec showed it.

## Limits

- Runtime tests need Docker, the local `mxbuild` and `mxruntime` images from `automation/run-e2e`, and a running test app (`runtime/runtime.sh start`). They are slower than unit tests: run the specs for the code you changed while you work, and the full suite before you hand in.
- The trial license refuses a 6th concurrent session. A run uses one browser and one Mendix session, and logs it out at the end. Don't open more.
- One Mendix version per run, 11.15.0 by default. Behavior can differ between versions.
- Not covered: layout and input (component tests), the finished widget as a user sees it (E2E), the Studio Pro preview and the widget XML.
