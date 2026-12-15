# mxcli pitfalls when editing widget test projects

These come from writing test pages for widget PRs with mxcli v0.31 to v0.38 and Mendix 10.24 to 11.17. They come on top of
the steps in `.claude/commands/mendix/edit-test-project.md`.

## mxcli accepting a model doesn't mean Mendix does

- `mxcli check` and `mxcli exec` pass models that Mendix rejects, such as a page or microflow without an allowed role.
  After every change, run `bash automation/mxcli/mx-testproject.sh verify <widget>`. It runs Mendix's own `mx check` on a
  copy of the project.
- `mx` needs an absolute `.mpr` path ("Value cannot be null (path)" otherwise), and it writes `javasource/`,
  `deployment/` and other folders next to the `.mpr`. Run it on a copy, as `verify` does.
- `exec` stops at the first statement that fails, and the statements before it are already written. Run a script on a
  fresh copy of the project, and compare the `Created page …` lines with the pages the script creates. Use absolute paths
  to the `.mdl` file and the `.mpr`: a relative path after a `cd` has failed with "Error reading file", and a pipe into
  `grep` or `tail` hides the failing exit code.

## CE0463 "The definition of this widget has changed"

- It shows when a property that the widget's editor config hides holds a value other than its XML default, or when the
  widget package (`.mpk`) in `widgets/` changed. `mx check` runs the widget's own `editorConfig`, so a PR that changes
  `*.editorConfig.ts` can be tested with it.
- `mx update-widgets <absolute .mpr>` resets hidden properties to their defaults and fills new properties on existing
  widgets. It also converts an MPR v2 project (`.mpr` + `mprcontents/`) into a single v1 file. On a v2 project, run
  `mxcli fix widgets -p <absolute .mpr> --mx "$(command -v mx)"` instead, which keeps v2.
- mxcli refuses most hidden properties itself (MDL-WIDGET10). Leave them out instead of setting them.

## Pluggable widgets

- mxcli reads each widget's definition from the `.mpk` files in the project's `widgets/` folder. A widget the project
  doesn't use yet works as soon as its `.mpk` is there; Studio Pro isn't needed.
- It caches definitions in `<project>/.mxcli/widgets/` and keeps using a cached one after the `.mpk` is replaced.
  Delete that folder after swapping an `.mpk`.
- The built-in definitions of some widgets lack properties, such as combo box static values, a drop-down sort's
  attribute list or a filter's linked attributes (MDL-WIDGET26). Run `mxcli widget extract --mpk <mpk> -o <dir>`, delete
  a `linkedDs` mapping from the `.def.json` if it has one (`exec` refuses linked data sources), and put the file in
  `<project>/.mxcli/widgets/`. Then use the widget keyword from that file.
- State every enumeration property your test depends on. An omitted one can be stored with a value other than the XML
  default, which can hide other values you set. Read what was stored with
  `mxcli bson dump -p <mpr> --type page --object <Module.Page>`, because `DESCRIBE PAGE` doesn't print every property.
- Some properties are never stored, and MDL-WIDGET06 says so: `file` and dynamic `image` properties of pluggable
  widgets, the tab index of core inputs and a group box without a header. Set them in Studio Pro.
- An optional text template written as `''` is ignored, and the XML default is stored. For a text that must be empty at
  runtime, bind it to an attribute that is never set: `'{EmptyText}'`.
- Text templates can't hold a literal `{`. Expression properties need a Mendix string literal: `'''#,##0'''`.
- An action on a data source's item, such as a gallery's `onClick` or a tree's `onChange`, gets its item from the
  runtime. Don't map that parameter: `call microflow M.F(Expanded = $expanded)`. mxcli check has asked for the mapping
  anyway (CE1571); run `exec --no-check` and `verify`.

## Pages and data

- Two pages that link to each other fail with "references before created". Create a stub of the first page, then
  `create or modify` it at the end of the script.
- `create or modify page` can keep a property value that the new statement no longer sets. To drop a setting, create the
  page again from a clean copy.
- The data source microflows of a page's data views run at the same time when it loads. When two of them create test
  data if none exists, both create it. Seed from one data source per page.
- A microflow that resets test data must `delete … refresh` and `commit … refresh`, or open pages keep showing deleted
  objects.

## Building and handing over

- `pnpm run e2e` runs `run-e2e ci`, which deletes `tests/` and downloads the test project branch again, so local edits
  are lost. Use `pnpm run e2edev`, which keeps the project.
- `pnpm run build` and `pnpm start` write the dev `.mpk` into `tests/testProject/widgets/`, even without `MX_PROJECT_PATH`.
  For a second build to compare with, use `pnpm run release`, which writes only to `dist/`.
- Before committing a project to the testProjects repo, remove what the tools leave in the project folder: `.mxcli/`
  (from running mxcli with the project as working directory) and `.claude/skills/widgets/` (from `mxcli widget docs`).
