# Component tests

Runs widget component tests in headless Chromium with Vitest browser mode. What to test and how to write a spec: [component test guidelines](../../docs/requirements/component-test-guidelines.md).

## Run

From the widget package:

```sh
pnpm run test:browser                  # type-check the specs, then run them once
pnpm run test:browser -t "fit to width" # only matching tests
pnpm run test:browser watch            # rerun on change (skips the type-check)
```

From the repo root, for every widget that has them: `pnpm run test:browser`. CI runs the same in the `Component tests` job of `BuildJobs.yml`. On GitHub Actions the config also annotates failures in the PR diff and writes `<widget>/.ctrf/component.json` for the job summary (see [ci-reports](../ci-reports/README.md)).

Before the first run:

```sh
pnpm turbo build --filter=<widget-package>^...   # shared dependencies resolve through dist/
pnpm --filter @mendix/component-tests exec playwright install chromium-headless-shell
```

The first run also downloads and compiles the theme (see below) into `automation/component-tests/node_modules/.cache/theme`. Set `GITHUB_TOKEN` if the GitHub API rate limit gets in the way.

Failure screenshots land in `<widget>/.vitest/attachments/` (git-ignored). `console.log` output of passing tests is hidden; add `--silent=false` to see it.

## Add component tests to a widget

1. `pnpm --filter <widget-package> add -D @mendix/component-tests@workspace:*`
2. In the widget's `package.json`, add the script `"test:browser": "run-component-tests"` and add `component-tests/` to the `lint` script.
3. Add `component-tests/tsconfig.json`:

    ```json
    {
        "extends": "../tsconfig.json",
        "include": ["./", "../src", "../typings"],
        "exclude": ["../src/**/__tests__", "../src/**/*.spec.ts", "../src/**/*.spec.tsx"],
        "compilerOptions": {
            "module": "esnext",
            "moduleResolution": "bundler",
            "types": ["@mendix/component-tests/client", "@vitest/browser-playwright", "node"],
            "noEmit": true
        }
    }
    ```

4. If the widget's styles ship in a module rather than in the widget (datagrid, gallery and the filters get theirs from `packages/modules/data-widgets`), list the module's themesource folder in `package.json`:

    ```json
    "componentTests": { "themesource": ["../../modules/data-widgets/src/themesource/datawidgets"] }
    ```

5. Write `component-tests/<Widget>.spec.tsx`.

If the type-check then fails on the widget's own source, override in this file what the widget's tsconfig sets differently: `types` for global typings such as `google.maps` (maps-web), a later `target` for newer syntax such as named regex groups (html-element-web), or a `paths` entry for a package whose `exports` have no types (progress-circle-web).

Specs live outside `src/` so Jest, whose `rootDir` is `src`, never picks them up. The `exclude` keeps the Jest specs out of the type-check, wherever they sit in `src/`; a spec can still import a test helper from `src/__tests__/`.

## What the shared config provides

- **The theme.** Widgets run inside Atlas in every Mendix app, and their SCSS relies on it (for example `.form-control`). The runner compiles the same Atlas Core and theme releases the e2e tests use: `atlas-core-v3.17.0` and `atlasui-theme-files-2024-01-25`, or `testProject.atlasCoreVersion` / `testProject.atlasThemeTag` from the widget's `package.json`. Modules from `componentTests.themesource` are compiled after Atlas Core in the same Sass run, as in an app, so they can use its variables. The result is cached by version and by the modules' SCSS content. It's kept as the last stylesheet on the page, as in an app, so it wins over a widget rule of the same specificity. Fonts are left out; text renders in a system font.
- **The widget build's SCSS resolution.** `@use "~package/file"` resolves to `node_modules`, as in the widget build.
- **The widget build's transform.** Class fields without an initializer (`height?: number;`) are kept, as in the widget build and in Jest. Each widget's tsconfig (target ES6) would make Vite drop them, and MobX can't make a missing field observable.
- **A real mouse.** `dragBy(locator, dx, dy)` from `@mendix/component-tests/pointer` presses the mouse on the element, moves it by (dx, dy) and releases it, through Playwright. It presses in the middle of the element; pass `{ from: { x, y } }` to press elsewhere, in pixels from its top-left corner. Use it for resizers, sliders, cropping and drawing.
- **Accessibility checks.** `expectAccessible(element)` from `@mendix/component-tests/a11y` runs axe-core with all WCAG 2.0–2.2 A and AA rules on the element and fails with a list of the violations. `axeViolations(element, { tags, rules })` returns them instead, for a narrower check.
- **Stubbed requests.** `stubRequests(/tile\.openstreetmap\.org/, { contentType: "image/png", base64 })` from `@mendix/component-tests/network` answers matching requests for the rest of the test; the runner removes the stubs after each test. Use it for map tiles, embeds and other remote content, so tests don't depend on the network.
- **A fake camera.** Chromium grants camera access and serves a generated test pattern. Set `componentTests.fakeCamera` in the widget's `package.json` to a `.y4m` or `.mjpeg` file (relative to the package) to have it play that video instead.
- **Mendix modules.** `mendix`, `mendix/components/web/Icon` and `mendix/filters/builders` resolve to mocks like the Jest setup's, and `mx-global` (the first import of a JavaScript action) to an empty module. The filter builders mock every export of the `mendix` typings, because an ES module import of a missing name fails.
- **Test utils.** `jest` points to `vi`, so `@mendix/widget-plugin-test-utils` builders work unchanged.
- **A local setup file.** `component-tests/setup.ts` in the widget runs before its specs, if it exists.
- **The browser.** Chromium, headless, 1280 × 800. Change the size in a test with `page.viewport(width, height)`.

## Prototype in React Cosmos

The same setup opens a widget in [React Cosmos](https://reactcosmos.org), so you can show a UI change to designers and developers before you build it. Fixtures render the real widget with mock data and the Atlas theme, and the Cosmos control panel changes their inputs live.

```sh
pnpm run cosmos          # the Cosmos UI on http://localhost:5000 (the next free port if that one is taken)
pnpm run cosmos:export   # a static Cosmos in <widget>/cosmos-export, to share without a dev setup
```

To add it to a widget, add the scripts `"cosmos": "run-cosmos"` and `"cosmos:export": "run-cosmos export"` and write fixtures in `cosmos/<Name>.fixture.tsx`. gallery-web has examples, including a prototype of dynamic filtering. A fixture file's default export is a component, or an object of components that show up as separate fixtures. Import from `@mendix/component-tests/cosmos`:

- `useFixtureInput(name, initial)` and `useFixtureSelect(name, { options })` add inputs to the control panel.
- `useInMemoryDatasource(rows, { key, fields })` returns a `ListValue` that pages, filters and sorts the rows when the widget asks, and `rowOf(item)` to find the row of an item. `fields` maps attribute ids to how to read them from a row, so a real filter widget in the fixture filters the items.

Cosmos uses this package's Vite config, so the theme, the build's transform and the `mendix` mocks are the same as in the tests. Two parts differ, because Vitest isn't running: `mendix/filters/builders` returns the expression trees the Mendix client builds, which `useInMemoryDatasource` evaluates, and `jest.fn` comes from `@vitest/spy`. Cosmos creates `cosmos/index.html` on its first run; it's git-ignored.

If the first page load fails with "Failed to fetch dynamically imported module", Vite was still optimizing dependencies; reload the page.

## When something goes wrong

- **"Browser connection was closed" and no test result.** The page crashed or hung, usually a render loop: a prop or a hook dependency that is a new array or object on every render.
- **A test fails and the next test in the file breaks too.** Await `unmount()` from `vitest-browser-react`; it returns a promise, and an unawaited one overlaps with the next render.
- **`toHaveTextContent("…")` fails on text that only contains the string.** In this Vitest version it matches the whole text; use `toMatchTextContent` for part of it or a RegExp.
- **A mock loses its implementation in the second test.** The config restores mocks after each test, so set the implementation of a module-level `vi.fn()` in `beforeEach`.
- **A test "fails" after you break the source to prove it.** Check that it's the test that fails, not the type-check: an edit that leaves a variable unused fails `tsc` before any test runs.
- **A CommonJS package's default import is `undefined`.** The widget build falls back to the whole module, Vite doesn't. Mock it the way the build resolves it (see progress-circle-web's spec for `shifty`).
- **A click on an `aria-disabled` element times out.** Playwright refuses it. To check that a read-only widget ignores clicks, use `click({ force: true })` and say why in a comment.
- **An accessibility check passes without checking anything.** axe skips color contrast for text of one character and for elements 0px wide. Use realistic content (a count of `12`, not `7`), and check a state that matters with `axeViolations` if a pass looks too easy.
- **A failing `expect.element` takes 15 seconds.** That's its default timeout. When you break the source on purpose, expect each run to take that long.
- **A test hangs on an action that waits for the user.** An `async` helper that returns the action's promise waits for it too. Return it wrapped (`return { result }`) and await it after the test has acted.
- **A smooth scroll passes alone and fails after another test.** A test that polls until the position looks right can end while the previous smooth scroll is still running, and that leftover animation swallows the next scroll. Wait for the window's `scrollend` event instead.
- **Paste tests.** The browser has no clipboard permission, so `navigator.clipboard.writeText` is refused. Put the text in an element on the page, select it, and use `userEvent.copy()` and `userEvent.paste()`.
