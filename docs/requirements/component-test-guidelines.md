# Component Test Guidelines

Component tests render a widget in headless Chromium with [Vitest browser mode](https://vitest.dev/guide/browser/), the widget's SCSS and Atlas Core. Layout, scrolling, focus, canvas, pointer input, and browser APIs all run for real. There is no Mendix runtime: props are built with `@mendix/widget-plugin-test-utils`, like in unit tests.

Setup and commands: `automation/component-tests/README.md`.

## Pick the layer

| The bug or behavior is about                                                                                                        | Layer                     | Where                             |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | --------------------------------- |
| Code that reads or writes a Mendix value: a store, atom or gate over `ListValue`, `EditableValue`, `ActionValue`                    | Runtime (Vitest + Mendix) | `automation/runtime-tests/specs/` |
| Small pure logic, rendered text: plain inputs and outputs, no Mendix value to set up                                                | Unit (Jest + RTL)         | `src/**/__tests__/*.spec.tsx`     |
| What the browser does: size, position, overflow, scrolling, focus, keyboard, canvas or SVG output, pointer and drag, real observers | Component (Vitest)        | `component-tests/*.spec.tsx`      |
| The finished widget on a real page: data from the server, actions and nanoflows, validation from the runtime                        | E2E (Playwright)          | `e2e/*.spec.js`                   |

A sign you are in the wrong layer: a unit test that stubs `clientWidth`, `getBoundingClientRect`, `ResizeObserver`, `IntersectionObserver`, `scrollIntoView`, or canvas. In jsdom those return what the test put there, so the test checks its own stub. Write a component test instead.

Only widgets with a `test:browser` script have component tests. To add them to another widget, follow the README.

## Writing a spec

```tsx
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import MyWidget from "../src/MyWidget";

test("opens the menu below the field", async () => {
    await page.viewport(1280, 800);
    const screen = await render(
        <div style={{ width: 300 }}>
            <MyWidget {...props} />
        </div>
    );

    await screen.getByRole("button", { name: "Open" }).click();

    await expect.element(screen.getByRole("listbox")).toBeVisible();
});
```

- Mount the widget's container component (`src/<Widget>.tsx`) with its props, so the widget's own wrapper and styles apply. Give it a sized parent, the way a Mendix page would.
- `render` is async. Await it.
- Find elements the way users do: `getByRole`, `getByLabelText`, `getByText`. Reach for `container.querySelector` only for elements with no role, such as a canvas or a popup's outer box.
- Act through `locator.click()` and `userEvent` from `vitest/browser`. They send real browser input through Playwright, so a covered or invisible element fails the test the way it would fail a user. Never use `fireEvent`.
- Click what the user's click lands on. When a widget collapses an input behind a placeholder, or covers a label with a transparent toggle (Plotly's legend), use `page.elementLocator(element)` on the element that takes the click.
- Drag with `dragBy(locator, dx, dy)` from `@mendix/component-tests/pointer`: real mouse down, moves and up.
- `hover()` jumps the mouse straight to its target. To test that a popup stays open while the pointer crosses the gap to it, move the pointer into the gap first.
- A Mendix value doesn't re-render the widget after `setValue`; the runtime does that in an app. When a test depends on the new value showing (a slider handle staying where it was dropped), wrap the widget in a small host component that re-renders after `setValue`.
- Assert with `expect.element(...)` and `expect.poll(...)`; both retry until the timeout. Never wait with `setTimeout`.
- Build Mendix values with the test-utils builders. Their `jest.fn()` mocks work here: the setup maps `jest` to `vi`.
- Serve files (a PDF, an image) from `component-tests/fixtures/` with a `?url` import.

## Assertions

- Measure with `getBoundingClientRect()`. Derive the expected numbers from the requirement (the fixture's page size, the menu's height cap), not from the code under test.
- Measure what users see: `getBoundingClientRect()` includes borders, `clientHeight` doesn't. When the code under test sizes things from one and you check with the other, say so next to the tolerance.
- Give geometry a tolerance that matches the requirement: `toBeCloseTo(value, 0)` for "the same width", a range for "inside the line". Fonts differ between macOS and the Linux CI runner, so text widths vary by a few pixels.
- Check accessibility the way assistive technology reads it: the role, the accessible name, `aria-activedescendant`, `aria-expanded`, `toBeInViewport()`.
- Run `expectAccessible(element)` from `@mendix/component-tests/a11y` on the widget in each state that renders different markup (empty, filled, open, read-only, error). axe needs the real layout and styles for rules such as color contrast, which is why it belongs in this layer. A violation that is a widget bug is a known bug: `test.fails`, with the rule in the comment.
- Don't load anything from the network. Stub remote content with `stubRequests` from `@mendix/component-tests/network`.
- Don't use screenshot comparisons. Baselines differ by OS and font.

## Before you hand in a test

Run the two edits from "Testing" in `AGENTS.md`: break the behavior and the test must fail, change only the internals and it must still pass. For geometry, break it for real: change the size, offset, or scale in the source, run the spec, and revert. When the behavior lives in a shared package, break it in the widget (a prop passed wrongly) if you can; otherwise say in the PR how you checked that the assertion can fail.

## Known bugs

When a spec reproduces a bug that is not fixed yet, keep it as `test.fails(...)` with a one-line comment that says what is wrong. It passes while the bug exists and fails once the bug is fixed. The fix then turns it into `test(...)`.

## What it can't check

- Runtime behavior: data sources loading and paging, actions and nanoflows, security, validation messages from the server. Test the models behind them with runtime tests (`runtime-test-guidelines.md`).
- The Studio Pro preview and the widget's XML configuration
- Atlas fonts and icon fonts. Text renders in a system font, so check positions, not glyph widths.
