import { getE2eTestProject } from "./families.mjs";

/**
 * A variant runs a package's e2e specs once more, against another test project, such as one on an older Mendix
 * version with Atlas Core 3, so styles and behaviour that differ there are tested too. A package lists them in
 * `e2eVariants`:
 *
 *     { "name": "mx10-atlas3", "mxVersion": "10", "modernClient": false, "testProject": { ...as testProject } }
 *
 * `mxVersion` is a key of mendix-versions.json. `modernClient` builds the project with --modern-web-client.
 */

const variantNamePattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** The variants in the package's `e2eVariants`, checked. Throws when one is incomplete. */
export function getE2eVariants(packageJson) {
    const variants = packageJson.e2eVariants ?? [];
    if (!Array.isArray(variants)) {
        throw new Error(`${packageJson.name}: e2eVariants must be an array.`);
    }

    const names = new Set();
    for (const variant of variants) {
        const where = `${packageJson.name}: e2e variant ${JSON.stringify(variant?.name)}`;
        if (typeof variant?.name !== "string" || !variantNamePattern.test(variant.name)) {
            throw new Error(`${where}: name must be lowercase letters, digits and hyphens.`);
        }
        if (names.has(variant.name)) {
            throw new Error(`${where}: name is used twice.`);
        }
        names.add(variant.name);
        if (typeof variant.mxVersion !== "string") {
            throw new Error(`${where}: mxVersion must be a key of mendix-versions.json.`);
        }
        if (!variant.testProject?.githubUrl || !variant.testProject?.branchName) {
            throw new Error(`${where}: testProject needs githubUrl and branchName.`);
        }
        if (variant.modernClient !== undefined && typeof variant.modernClient !== "boolean") {
            throw new Error(`${where}: modernClient must be true or false.`);
        }
    }
    return variants;
}

/**
 * The runs of the package's e2e specs, in order. Each run has the test project to download, the Mendix version to
 * build and run it with, whether to build it for the React client, and the variant's name (undefined for the
 * package's own test project).
 *
 * @param {object} packageJson
 * @param {object} options
 * @param {string} options.mendixVersion   Mendix version of the package's own test project.
 * @param {boolean} options.modernClient   Whether the package's own test project uses the React client.
 * @param {Record<string, string>} options.versionMap   Contents of mendix-versions.json.
 * @param {string} [options.variant]       Run only this variant.
 * @param {boolean} [options.withVariants] Run the variants after the package's own test project.
 */
export function planE2eRuns(packageJson, { mendixVersion, modernClient, versionMap, variant, withVariants = true }) {
    const variants = getE2eVariants(packageJson);
    const toRun = variants.map(entry => {
        const version = versionMap[entry.mxVersion];
        if (!version) {
            throw new Error(`e2e variant ${entry.name}: mendix-versions.json has no "${entry.mxVersion}".`);
        }
        return {
            variant: entry.name,
            testProject: entry.testProject,
            mendixVersion: version,
            modernClient: entry.modernClient ?? false
        };
    });

    if (variant !== undefined) {
        const run = toRun.find(entry => entry.variant === variant);
        if (!run) {
            const known = variants.map(entry => entry.name).join(", ") || "none";
            throw new Error(`${packageJson.name} has no e2e variant "${variant}". Its variants: ${known}.`);
        }
        return [run];
    }

    const ownRun = { variant: undefined, testProject: getE2eTestProject(packageJson), mendixVersion, modernClient };
    return withVariants ? [ownRun, ...toRun] : [ownRun];
}

/**
 * The Playwright project of a run: the browser, with the variant's name appended. The project name is part of
 * every screenshot baseline's name (`<name>-chromium-mx10-atlas3-linux.png`), so a variant has its own baselines.
 * Must match the project that playwright.config.cjs defines for E2E_VARIANT.
 */
export function getPlaywrightProject(browser, variant) {
    return variant ? `${browser}-${variant}` : browser;
}

/** The environment for Playwright in a run: MODERN_CLIENT and E2E_VARIANT as the run needs them, nothing inherited. */
export function getPlaywrightEnv(env, { variant, modernClient }) {
    const result = { ...env };
    delete result.MODERN_CLIENT;
    delete result.E2E_VARIANT;
    if (modernClient) {
        result.MODERN_CLIENT = "true";
    }
    if (variant) {
        result.E2E_VARIANT = variant;
    }
    return result;
}
