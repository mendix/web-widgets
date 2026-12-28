# Web Widgets E2E testing

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li><a href="#prerequisites">Prerequisites</a></li>
    <li><a href="#structure">Structure</a></li>
    <li><a href="#executing-e2e-tests-locally">Executing E2E tests locally</a>
      <ul>
        <li><a href="#focusing-a-test">Focusing a test</a></li>
      </ul>
    </li>
    <li><a href="#updating-the-test-project">Updating the test project</a></li>
    <li><a href="#updating-the-visual-screenshots-baseline">Updating the visual screenshots baseline</a></li>
    <li><a href="#contributing">Contributing</a></li>
  </ol>
</details>

## Prerequisites

Please note that it is necessary to have `pnpm`, `node`, and `docker` installed as part of the environment setup.

- ![Current node engine](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fmendix%2Fweb-widgets%2Fmain%2Fpackage.json&query=%24.engines.node&label=node&color=%23339933&logo=node.js) version of [Node.js](https://nodejs.org/en/download)

- ![Current pnpm version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fmendix%2Fweb-widgets%2Fmain%2Fpackage.json&query=%24.engines.pnpm&label=pnpm&color=%23f69220&logo=pnpm) version of [pnpm](https://pnpm.io/installation)

- ![Current docker version](https://img.shields.io/badge/docker_engine-%5E25-blue?logo=docker) version of [docker](https://docs.docker.com/engine/install/)

## Structure

This automation testing structure consists of two scripts for running e2e tests using [Playwright](https://playwright.dev/). The first script, `pnpm run e2e`, is utilized in our CI process on GitHub Actions. This script calls a Docker file which sets up the environment to execute the testProject using Mendix Runtime and MxBuild. The test execution happens automatically, and you can view the results in the terminal. More details you can check in the Github Workflow file `BuildJobs.yml` in the job section `e2e`.

The second script, `pnpm run e2edev`, is used for running or debugging an e2e test execution locally. It downloads the test project and updates all dependencies. This allows you to run the test project in the Studio Pro and monitor the script execution. At the end, it launches the Playwright GUI, providing a visual interface to easily modify the test specification.

All these files are part of an internal package called `run-e2e`, where all the configurations and scripts are located. The test specification files are placed in the widget folder in a folder called `e2e` following the tree file below:

```sh
├── <widgetPackageName>
│    └── e2e
│        └── <widgetName>.spec.js
├── tests
│   └── testProject
├── package.json
└── playwright.config.cjs
```

### Chunks in CI

CI splits the packages with e2e tests over up to 8 jobs (chunks), planned by `bin/run-e2e-in-chunks.mjs`. On pull requests it takes only the packages that the change affects, about 3 per chunk, and none when only unit tests, component tests or docs changed. It balances the chunks by how long each package took in CI, which is mostly building the widget and starting its app, not the number of spec files. Those times are in `e2e-durations.json`. When the chunks of a full run (a push to `main`) finish far apart, refresh it from that run:

```sh
node automation/run-e2e/bin/update-e2e-durations.mjs --run <run id>
```

### Families: one test project for a module and its widgets

A family is a package, such as a module, that runs the e2e specs of all its widgets against one test project. The project is built and started once instead of once per widget, and it contains the module as it ships: its widgets, styles and JavaScript actions.

The widgets of a family are its `mxpackage.dependencies`. Because the family package depends on them, CI selects it whenever one of them changes, a shared package they use changes, or the module itself changes (for example only its styles). CI then runs the family and leaves out its widgets, so their specs run once.

To make a package a family:

1. Add `e2eTestProject` to its `package.json`, with the same fields as `testProject`. It's separate because a module's `testProject` is the project its release exports the module from.
2. Add `"e2e": "MODERN_CLIENT=--modern-web-client run-e2e ci --members"` and `@mendix/run-e2e` to its `devDependencies`.
3. Add an `e2e-update-project` script that builds the whole family into `MX_PROJECT_PATH`, such as `build:include-deps` in `data-widgets`.
4. In each widget of the family, point `testProject` at the family's test project and set `e2e-update-project` to the family's build. `pnpm run e2e` and `pnpm run e2edev` in a widget then use the family's project and run only that widget's specs.

With `--members`, `run-e2e ci` runs Playwright in the family's own `e2e/` folder, if it has one (it then needs a `playwright.config.cjs` like the widgets have), and in each widget's folder. A failing widget doesn't stop the others.

The pages of each widget are under their own URL prefix in the family's project (`/p/gallery`, `/p/gallery/multi-selection`), so pages of different widgets can't collide.

`run-e2e-in-chunks.mjs --print-packages` lists the packages a run covers, with a family standing in for its widgets; the RC nightly runs those. `pnpm run update-screenshots-local update <family>` (for example `data-widgets`) updates the screenshots of every widget in the family against one runtime; with a widget's name it updates only that widget's, against the family's project.

### Variants: the same specs against another test project

A widget's styles and behaviour can differ on an older Mendix version, Atlas Core or client than its test project uses. For example, Atlas Core 3 (Mendix 10) lacks CSS variables that Atlas Core 4 defines. A variant runs the widget's e2e specs once more, against another test project. List the variants in `e2eVariants` in the widget's `package.json`:

```json
"e2eVariants": [
    {
        "name": "mx10-atlas3",
        "mxVersion": "10",
        "modernClient": false,
        "testProject": {
            "githubUrl": "https://github.com/mendix/testProjects",
            "branchName": "combobox-web-mx10-atlas3",
            "atlasCoreVersion": "3.22.1",
            "atlasThemeTag": "atlasui-theme-files-2024-01-25"
        }
    }
]
```

- `name`: lowercase letters, digits and hyphens. It names the variant's Playwright project (`chromium-<name>`) and its results folder (`test-results/<name>/`).
- `mxVersion`: a key of `mendix-versions.json`. `PublishMxImages.yml` publishes the images of every version a variant uses.
- `modernClient`: `true` builds the project with `--modern-web-client`. Leave it `false` for a project on the Dojo client.
- `testProject`: the same fields as `testProject`, usually a branch of its own.

`pnpm run e2e` runs the widget's own test project first, then each variant, one after the other: each run downloads its project into `tests/testProject`. A failing run doesn't skip the next, and the command fails if any run failed. To run one of them only:

```sh
$ pnpm run e2e --variant mx10-atlas3   # only the variant
$ pnpm run e2e --no-variants           # only the widget's own test project
$ pnpm run e2edev --with-preps --variant mx10-atlas3
```

With `--no-setup-project`, or in release candidate runs (`RC=true`), `pnpm run e2e` runs the widget's own test project only.

A spec can tell which run it's in from `process.env.E2E_VARIANT` (unset for the widget's own test project). A variant has its own screenshot baselines, `<snapshotName>-chromium-<name>-linux.png`, next to the widget's own. After the first CI run of a new variant, take them with `pnpm run update-screenshots <run URL>`, or run `pnpm run update-screenshots-local update <widget> --variant <name>`.

## Executing E2E tests locally

Please make sure to follow these steps:

1. Clone the repository:

    ```sh
    $ git clone https://github.com/mendix/web-widgets.git
    ```

2. Install the dependencies:

    ```sh
    $ cd web-widgets
    $ pnpm install
    ```

3. Go to the {widgetName} (package) folder you want to test on, set `GITHUB_TOKEN` environment variable. You can create a Github token through your [Github profile settings](https://github.com/settings/tokens).

    ```sh
    $ cd packages/pluggableWidgets/<widgetPackageName>/

    # Mac and Linux:
    $ export GITHUB_TOKEN="<GithubTokenCreatedValue>"
    ```

4. Run `pnpm run e2edev` and follow the instructions in the terminal.
5. Locate the desired widget path in the test project.
6. Run the test project in Mendix Studio Pro.
7. Once the project is running, proceed with the next step of the script in the terminal to verify if the desired test project port is listening. If it is, the Playwright GUI will be initiated.
8. In the Playwright GUI interface, select the test spec and execute it. From there, you can debug or fix the test case in your preferred IDE.

### Running `pnpm run e2e` when the host can't reach Docker containers

On some setups (for example Docker-in-Docker sandboxes) the runtime starts and reports healthy, but every test times out loading the page because the host can't reach containers on Docker bridge networks. Set `E2E_HOST_NETWORK=1` to run the Mendix runtime on the host network instead. Ports `8080` and `8090` must be free:

```sh
$ E2E_HOST_NETWORK=1 pnpm run e2e
```

On Linux the runtime containers run as root. After each run, and before the next one, the runner hands the files they write in `tests/` and `results/` back to your user. You don't need `sudo` to clean up the test project.

### Where the mxbuild and mxruntime images come from

`pnpm run e2e` uses a local `mxbuild:<version>` and `mxruntime:<version>` image when you have one. Otherwise it pulls the image from `ghcr.io/mendix/web-widgets`, and if that fails it builds the image from `docker/`. The registry tag is the Mendix version plus a hash of the Dockerfile, so a changed Dockerfile is built locally until its image is published.

The [Publish mxbuild and mxruntime images](../../.github/workflows/PublishMxImages.yml) workflow publishes them from `main` when `mendix-versions.json` or a Dockerfile changes. To publish a new Mendix version before the pull request that adds it is merged, run that workflow from `main` with the version as input.

To pull the images on your own machine, log in to GHCR with a personal access token that has the `read:packages` scope:

```sh
$ echo <token> | docker login ghcr.io -u <github-user> --password-stdin
```

Release candidate runs (`RC=true`) always build their images from the downloaded Mendix build. Those images are never pulled or published.

### Focusing a test

To focus a test to only execute it instead of the whole suite, for that is possible to use `test.only` annotation in the test specification. You can see more details [here](https://playwright.dev/docs/test-annotations#focus-a-test).

## Updating the test project

As these packages are separated by widget we have 1-1 test project and widgets.

In this [GitHub repository](https://github.com/mendix/testProjects). These projects are separated by branches. Each branch should have the same name as the widget package name. In the package.json file of the widget, you should declare the branch name using the template of the test project section below:

```json
"testProject": {
    "githubUrl": "https://github.com/mendix/testProjects",
    "branchName": “<branch Name>”
  }
```

During `e2e` and `e2edev` the Atlas files of the test project are replaced with a pinned release from the [Atlas repository](https://github.com/mendix/atlas/releases): Atlas Core `3.17.0` for `themesource/atlas_core` and `atlasui-theme-files-2024-01-25` for `theme`. A test project built on another Atlas version (for example Atlas Core 4) can override either pin in the same section:

```json
"testProject": {
    "githubUrl": "https://github.com/mendix/testProjects",
    "branchName": "<branch Name>",
    "atlasCoreVersion": "4.5.0",
    "atlasThemeTag": "atlasui-theme-files-2025-10-08"
  }
```

- `atlasCoreVersion` — version of an `atlas-core-v<version>` release. It should match the Atlas Core module version of the test project.
- `atlasThemeTag` — tag of an `atlasui-theme-files-<date>` release.

To update the test project you can follow the steps below:

1. Clone this repository;
2. Open the existent mpr file in the Studio Pro;
3. Do your changes and Save All;
4. Commit the changes in the mpr file;
5. Execute the `e2e` or `e2edev` script to use the updated project.

## Updating the visual screenshots baseline

The baselines (`<snapshotName>-chromium-linux.png`) must match the screenshots CI takes. Text renders differently on other machines, also on Linux machines with other fonts, so a baseline made by running `e2e` or `e2edev` on your machine or in a dev container can fail on CI. Use one of these scripts instead:

- `pnpm run update-screenshots <run URL>`: after a CI run in which screenshots failed, downloads the screenshots that run took and writes them as the new baselines.
- `pnpm run update-screenshots-local update <widget>`: runs the widget's e2e tests in the Playwright Docker image, against a Mendix runtime container, and writes the new baselines. It needs Docker.

## Contributing

See [CONTRIBUTING.md](https://github.com/mendix/web-widgets/blob/main/CONTRIBUTING.md).
