# Widget catalogue: how it works and how it stays in sync

The widget catalogue is a website where you can see the Mendix web widgets working, change their settings the way you would in Studio Pro, and try new design ideas. It runs on [React Cosmos](https://reactcosmos.org). This page explains, step by step, where everything comes from and what updates by itself.

## In one minute

- The catalogue does **not** keep its own copy of the widgets. Each page imports the **real widget source** from this repository.
- So when the code in the repository changes, for example after a `git pull`, the catalogue shows the change straight away.
- Two things are **not** from the repository: the sample data (a few fake products or employees) and the Mendix runtime (replaced by a small stand-in).
- Today, you update the catalogue by pulling the repository. A hosted copy that updates by itself is the next step. See "Making the sync automatic" below.

```
 github.com/mendix/web-widgets
              |
              |  git pull (or "Sync fork")
              v
 packages/pluggableWidgets/<widget>/
        src/                  <- the real widget code
        src/<Widget>.xml      <- the real Studio Pro properties
        cosmos/               <- the catalogue pages (this feature)
              |
              |  pnpm run catalogue
              v
 One website, one sidebar:   About | Gallery | Data grid 2 | ...
```

## What you see, and where it lives

Every widget has the same three parts in the sidebar. Each part is a folder next to the widget's code:

| In the sidebar   | Folder                                 | What it is                                                                |
| ---------------- | -------------------------------------- | ------------------------------------------------------------------------- |
| Overview         | `cosmos/<Widget>/Overview.fixture.tsx` | The widget as it works today, with a Studio Pro properties pane beside it |
| Current Features | `cosmos/<Widget>/Current Features/`    | One page per feature that is already built                                |
| Experimentation  | `cosmos/<Widget>/Experimentation/`     | Design ideas to discuss. Not built behavior                               |

A page is a file ending in `.fixture.tsx`. Adding a file adds a page. The About page counts these files, so its numbers are always correct.

## How a page gets the real widget

1. The page imports the widget from its source folder, for example `import { Gallery } from "../../src/Gallery"`.
2. Vite compiles it with the same setup the component tests use (`automation/component-tests`). That setup replaces the `mendix` package, which only exists inside a running Mendix app, with a small stand-in.
3. The Atlas theme is added to the page, so the widget looks like it does in an app.
4. The sample rows come from a helper (`useInMemoryDatasource`) that behaves like a Mendix list: it pages, filters and sorts.

Because step 1 uses the real source, there is nothing to copy and nothing to keep up to date by hand.

## The Studio Pro properties pane

The pane is built from the widget's own files, not from a screenshot:

- The list of properties, their captions and their groups come from `src/<Widget>.xml`.
- Which properties are shown or hidden, and which values are not allowed, come from `src/<Widget>.editorConfig.ts`. The catalogue calls the same `getProperties` and `check` functions that Studio Pro calls.

So when a developer adds a property to the XML, it appears in the pane on the next reload. The pane only applies a configuration that passes `check`, like Studio Pro.

## Where the data comes from

| What                          | Where it comes from                                                                                                                                                                                | Updates by itself?                                                               |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Widget code and styles        | `packages/pluggableWidgets/<widget>/src` in this repository                                                                                                                                        | Yes, as soon as the files change (Vite hot reload)                               |
| Studio Pro properties         | `<Widget>.xml` and `<Widget>.editorConfig.ts` in the same folder                                                                                                                                   | Yes                                                                              |
| Atlas theme (colors, spacing) | Downloaded once from the Atlas releases on GitHub, then cached in `automation/component-tests/node_modules/.cache/theme`. The versions are set in each widget's `package.json` under `testProject` | Only when a version changes, and after a restart. The first start needs internet |
| Sample rows                   | Written in the catalogue pages (for example `products.ts`)                                                                                                                                         | No. They are examples, not real Mendix data                                      |
| Mendix runtime                | A stand-in in `automation/component-tests/lib/mocks`                                                                                                                                               | No. It mimics the parts widgets use                                              |

## How one catalogue shows several widgets

Cosmos can only read one root folder, and it does not follow links to other folders. So `pnpm run catalogue` builds a small generated root, `automation/component-tests/.catalogue/cosmos` (ignored by git):

1. It looks for every `packages/pluggableWidgets/*/cosmos` folder.
2. For each page file it writes a one-line stub that re-exports the real file.
3. It writes the About page, which counts the stubs.
4. It watches the widgets' `cosmos` folders. When a page file is added or removed, the stubs are updated and the sidebar changes without a restart.
5. It merges the theme settings of all widgets (for example the Data widgets theme that Data grid 2 needs) into one theme.
6. It gives each widget its own copy of the `brandi` injection library (see `lib/cosmos/vite.config.mjs`). Gallery and Data grid 2 set up the same shared classes in different ways. Each is its own bundle in a Mendix app, but in one catalogue page they would overwrite each other.

Editing a real page file changes the page right away, because the stub only points to it.

## Running it

| Command                                    | What it does                                                                                  |
| ------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `pnpm run catalogue` (repository root)     | Starts the catalogue with every widget. Opens on http://localhost:5000, or the next free port |
| `pnpm run cosmos` (inside a widget folder) | Starts only that widget's pages                                                               |
| `COSMOS_PORT=5100 pnpm run catalogue`      | Chooses the port                                                                              |

## Keeping it in sync with GitHub

### What works today

1. Get the latest repository: `git pull`, or **Sync fork** on GitHub if you work from a fork.
2. Keep Cosmos running. Changed widget code and new or removed pages appear by themselves.
3. Restart Cosmos only after a change to `package.json` (for example a new Atlas version).

This is automatic on your machine, but it needs a pull, and the catalogue only exists on your machine.

### What is not automatic yet

- **A new feature does not get a page by itself.** A person has to write the page. The Studio Pro pane does update by itself, because it reads the XML.
- **There is no hosted copy yet.** Nobody else sees the catalogue unless they run it, until the Pages workflow is switched on.
- **A widget change can break a page.** If a developer renames a property, the page that uses it fails to compile.

### Making the sync automatic (proposal)

Step 2 is written but not switched on, and steps 1, 3 and 4 are not built. Each needs a person with the right access to approve it, because it changes the repository's automation.

1. **Keep the fork current.** A scheduled GitHub Action runs `gh repo sync <fork> --source mendix/web-widgets`, so the fork always has the latest widget code. If you work on the upstream repository, skip this step.
2. **Publish the catalogue on every merge.** The workflow `.github/workflows/WidgetCatalogue.yml` builds the static website with `pnpm run catalogue export` and publishes it with GitHub Pages. Everyone then opens one link, and it is rebuilt from the newest code on each push. It needs a one-time setup by someone with admin rights on the repository:
    - Settings, Pages, Source: **GitHub Actions**.
    - Settings, Environments, `github-pages`, Deployment branches: allow the branch the workflow runs on.
    - A maintainer should pin the two Pages actions to a commit SHA, as the other workflows do.

    The static site was tested under a sub-path (`/web-widgets/`): the sidebar, About page, both widgets, the buttons between pages and the Poppins font all work, with no failed requests. Pull requests could get a preview link in the same way.

3. **Catch broken pages early.** The same workflow could also run `npx tsc -p cosmos/tsconfig.json` in each widget. A renamed property then fails the build with a clear error, instead of a blank page. A short test can also open every page and fail if the browser console has errors.
4. **Remind people to add a page.** A pull request check, or a line in the pull request template, asks: "Did this change a widget feature? Add or update its catalogue page." It reminds and does not block.

With steps 1 to 3 the catalogue is rebuilt from the repository on every change, with no manual work. Step 4 is what keeps the pages complete.

## Limits to know about

- The chart widgets need the shared charts package built first: `pnpm --filter @mendix/shared-charts build`. Plotly is one very large file, so a dev site that includes the chart widgets loads about 26 MB of JavaScript on every page; the static export is about 8 MB (2 MB compressed).
- A new page inside a widget that already has pages shows up without a restart. A brand-new widget folder (and its stylesheet and theme modules) is only picked up when the catalogue starts, so restart it after adding a widget.
- When you test the filter widgets with Playwright, choose a comparison with a real mouse click or the keyboard. Playwright's `.click()` on the comparison menu makes the page stop with "Maximum update depth exceeded"; a real mouse and the keyboard work.
- The Mendix runtime is a stand-in. It is good for layout, settings and interaction. It does not run microflows, security or real data.
- Two widgets cannot use the same folder name inside `cosmos/`. The runner stops with a message if they do.
- Each widget's theme version is set in its own `package.json`. The catalogue uses the first widget's version and adds up the theme modules of all of them.
- Experimentation pages are design prototypes. They show an idea, not behavior that exists in the widget.

## Where to look in the code

| File                                                         | Purpose                                                                       |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| `automation/component-tests/bin/run-cosmos.mjs`              | The runner: normal mode, `export` and `catalogue`                             |
| `automation/component-tests/lib/cosmos/ui-plugin/sidebar.js` | Sidebar tweaks: the WIDGETS title, Overview first, About first, click to open |
| `automation/component-tests/lib/cosmos/setup.mjs`            | Loads the Atlas theme before every page                                       |
| `automation/component-tests/lib/theme.mjs`                   | Downloads and compiles the Atlas theme                                        |
| `automation/component-tests/lib/cosmos/datasource.mjs`       | The in-memory Mendix list used for sample rows                                |
| `packages/pluggableWidgets/<widget>/cosmos/`                 | A widget's catalogue pages                                                    |
