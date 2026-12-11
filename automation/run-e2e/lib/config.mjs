import { fileURLToPath } from "node:url";

export const testsDir = "tests";
export const testProjectDir = "tests/testProject";
export const postUnzipProjectDirGlob = "tests/testProjects-*";
export const mprFileGlob = "tests/testProject/*.mpr";
export const nameForDownloadedArchive = "testProject.zip";
export const nameForDownloadedAtlasCore = "AtlasCore.zip";
export const nameForDownloadedAtlasTheme = "AtlasTheme.zip";
export const atlasCoreReleaseUrl = "https://api.github.com/repos/mendix/atlas/releases";
// Defaults, a package can override them with atlasCoreVersion and atlasThemeTag in its e2eTestProject or testProject
export const defaultAtlasCoreVersion = "3.17.0";
export const defaultAtlasThemeTag = "atlasui-theme-files-2024-01-25";
export const mxVersionMapPath = fileURLToPath(new URL("../mendix-versions.json", import.meta.url));
// Published by .github/workflows/PublishMxImages.yml
export const mxImageRegistry = "ghcr.io/mendix/web-widgets";
export const tmpDirPrefix = "run_e2e_files_";
export const atlasDirsToRemove = [
    "tests/testProject/themesource/atlas_ui_resources",
    "tests/testProject/themesource/atlas_core",
    "tests/testProject/themesource/atlas_nativemobile_content",
    "tests/testProject/themesource/atlas_web_content",
    "tests/testProject/themesource/datawidgets"
];
