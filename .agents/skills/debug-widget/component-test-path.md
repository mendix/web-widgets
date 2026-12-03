# Component test path

Reproduce and verify a Layout/CSS or Interaction bug in headless Chromium, without a Mendix app. The phases match the main workflow. Rules for writing the spec: `docs/requirements/component-test-guidelines.md`.

## Phase 1: Reproduce

1. **Check the widget.** It needs a `test:browser` script. If it has none, add it first (`automation/component-tests/README.md`, "Add component tests to a widget").
2. **Build the shared dependencies:** `pnpm turbo build --filter=<widget-package>^...`
3. **Write the spec** in `component-tests/<Widget>.spec.tsx`. Mount the widget's container component with the props from the bug report, in a parent sized like the page in the report. Capture the symptom as an assertion on what the user sees: a size, a position, `toBeInViewport()`, the focused element, `aria-activedescendant`.
4. **Run it:** `pnpm run test:browser -t "<test name>"`
5. **Confirm reproduction.** The assertion fails with the wrong value from the report. If it passes, the props or the layout don't match the report yet: fix the spec, not the widget. Failure screenshots are in `.vitest/attachments/`, and they show what the user would see.

## Phase 2 and 3: Fix

Same as the main workflow, minus the deploy: the spec imports the source directly, so a rerun picks up the change.

## Phase 4: Verify

1. Rerun the spec. It must pass.
2. Break the fix on purpose (revert one line) and rerun. The spec must fail. Restore the fix.
3. Run the widget's unit tests and `pnpm run test:browser` for the whole widget.
4. Keep the spec as the regression test. If the report also involved runtime behavior, say what the component test doesn't cover and how to check it in the app.
