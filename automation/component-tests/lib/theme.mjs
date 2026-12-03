import crossZip from "cross-zip";
import { createHash } from "node:crypto";
import {
    cpSync,
    createWriteStream,
    existsSync,
    mkdirSync,
    mkdtempSync,
    readdirSync,
    readFileSync,
    renameSync,
    rmSync,
    writeFileSync
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import * as sass from "sass";

// Same releases and package.json overrides as the e2e tests (automation/run-e2e/lib/config.mjs),
// so both layers style widgets with the same Atlas.
const RELEASES_URL = "https://api.github.com/repos/mendix/atlas/releases";
const DEFAULT_CORE_VERSION = "3.17.0";
const DEFAULT_THEME_TAG = "atlasui-theme-files-2024-01-25";

// Reads the theme settings from a widget's package.json:
// - testProject.atlasCoreVersion / testProject.atlasThemeTag: the Atlas releases, shared with e2e
// - componentTests.themesource: in-repo module folders whose web/main.scss styles the widget in an app,
//   relative to the package (for example the data-widgets module for datagrid)
export function themeConfig(packageJson, packageDir) {
    return {
        coreVersion: packageJson.testProject?.atlasCoreVersion ?? DEFAULT_CORE_VERSION,
        themeTag: packageJson.testProject?.atlasThemeTag ?? DEFAULT_THEME_TAG,
        modules: (packageJson.componentTests?.themesource ?? []).map(dir => resolve(packageDir, dir))
    };
}

async function fetchOk(url, headers = {}) {
    const response = await fetch(url, { headers });
    if (!response.ok) {
        throw new Error(`Can't fetch ${url}: HTTP ${response.status}`);
    }
    return response;
}

// Downloads the first asset of an Atlas release once, and keeps only the folder `pick` in the cache.
async function cachedRelease(tag, pick, cacheDir) {
    const target = join(cacheDir, "releases", tag);
    if (existsSync(target)) {
        return target;
    }
    console.log(`Downloading ${tag} for component tests`);
    const headers = { Accept: "application/vnd.github+json" };
    if (process.env.GITHUB_TOKEN) {
        headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    const [asset] = (await (await fetchOk(`${RELEASES_URL}/tags/${tag}`, headers)).json()).assets ?? [];
    if (!asset) {
        throw new Error(`Atlas release ${tag} has no assets`);
    }
    const work = mkdtempSync(join(tmpdir(), "component-tests-atlas-"));
    try {
        const archive = join(work, "release.zip");
        const download = await fetchOk(asset.browser_download_url);
        await pipeline(Readable.fromWeb(download.body), createWriteStream(archive));
        crossZip.unzipSync(archive, join(work, "out"));
        mkdirSync(join(cacheDir, "releases"), { recursive: true });
        cpSync(join(work, "out", pick), `${target}.partial`, { recursive: true });
        renameSync(`${target}.partial`, target);
    } finally {
        rmSync(work, { recursive: true, force: true });
    }
    return target;
}

function hashScss(hash, dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) {
            hashScss(hash, path);
        } else if (entry.name.endsWith(".scss")) {
            hash.update(path).update(readFileSync(path));
        }
    }
}

// Returns the path of the compiled theme CSS: Atlas Core, then each module, compiled together the way a
// Mendix app does it, so modules see Atlas's variables. Rebuilt when a version or a module's SCSS changes.
export async function ensureThemeCss({ coreVersion, themeTag, modules }, cacheDir) {
    const hash = createHash("sha256").update(`${coreVersion}\n${themeTag}\n`);
    for (const dir of modules) {
        hashScss(hash, join(dir, "web"));
    }
    const outFile = join(cacheDir, `theme-${hash.digest("hex").slice(0, 16)}.css`);
    if (existsSync(outFile)) {
        return outFile;
    }

    const atlasCore = await cachedRelease(`atlas-core-v${coreVersion}`, "themesource/atlas_core", cacheDir);
    const themeWeb = await cachedRelease(themeTag, "web", cacheDir);

    // Each module's main.scss imports the app's variables from ../../../theme/web.
    const project = mkdtempSync(join(tmpdir(), "component-tests-theme-"));
    try {
        cpSync(atlasCore, join(project, "themesource/atlas_core"), { recursive: true });
        cpSync(themeWeb, join(project, "theme/web"), { recursive: true });
        const names = ["atlas_core"];
        for (const dir of modules) {
            cpSync(dir, join(project, "themesource", basename(dir)), { recursive: true });
            names.push(basename(dir));
        }
        const main = join(project, "main.scss");
        writeFileSync(main, names.map(name => `@import "themesource/${name}/web/main";\n`).join(""));

        console.log(`Compiling Atlas Core ${coreVersion} with ${themeTag} (${names.join(", ")}) for component tests`);
        const { css } = sass.compile(main, { logger: sass.Logger.silent });
        mkdirSync(cacheDir, { recursive: true });
        // Font files are served by a Mendix app, not by the test server; text falls back to system fonts.
        writeFileSync(`${outFile}.partial`, css.replace(/^@import url\([^)]*\);\s*$/gm, ""));
        renameSync(`${outFile}.partial`, outFile);
    } finally {
        rmSync(project, { recursive: true, force: true });
    }
    return outFile;
}
