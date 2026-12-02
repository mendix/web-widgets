import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";
import CtrfReporter from "@mendix/ci-reports/vitest-reporter";
import { ensureThemeCss, themeConfig } from "./lib/theme.mjs";
import { clearStubs, dragBy, stubRequests } from "./lib/commands.mjs";

const packageDir = process.cwd();
const own = path => fileURLToPath(new URL(path, import.meta.url));
const localSetup = join(packageDir, "component-tests/setup.ts");
const packageJson = JSON.parse(readFileSync(join(packageDir, "package.json"), "utf8"));
const themeCss = await ensureThemeCss(themeConfig(packageJson, packageDir), own("./node_modules/.cache/theme"));
// Chromium plays this video file as the webcam: `componentTests.fakeCamera` in the widget's package.json.
const fakeCamera = packageJson.componentTests?.fakeCamera;
const cameraArgs = [
    "--use-fake-ui-for-media-stream",
    "--use-fake-device-for-media-stream",
    ...(fakeCamera ? [`--use-file-for-fake-video-capture=${join(packageDir, fakeCamera)}`] : [])
];
// The browser's time zone, for widgets whose behaviour depends on it: `componentTests.timezoneId` in package.json.
const timezoneId = packageJson.componentTests?.timezoneId;

export default defineConfig({
    root: packageDir,
    plugins: [react()],
    // Specs import axe-core through lib/a11y.mjs, which Vite's dependency scan doesn't read; found late, it would
    // reload the page and fail the first run on a clean cache, as on CI.
    optimizeDeps: { include: ["axe-core"] },
    // Compile like the widget build, not like each widget's tsconfig: its ES6 target makes Vite drop class fields
    // without an initializer (`height?: number;`), and MobX can only make fields observable that exist.
    oxc: { tsconfig: { compilerOptions: { jsx: "react-jsx", useDefineForClassFields: true } } },
    resolve: {
        alias: [
            // Widgets run inside Atlas in every Mendix app; lib/setup.mjs loads it into the test page.
            { find: /^@mendix\/component-tests\/theme\.css/, replacement: themeCss },
            // The widget build resolves `~package/file` in SCSS to node_modules, as webpack did.
            { find: /^~(?=[@\w])/, replacement: "" },
            // `mendix` is types-only (its entry throws) and these modules only exist inside a Mendix app.
            { find: /^mendix$/, replacement: own("./lib/mocks/mendix.mjs") },
            { find: /^mendix\/components\/web\/Icon$/, replacement: own("./lib/mocks/web-icon.mjs") },
            { find: /^mendix\/filters\/builders$/, replacement: own("./lib/mocks/filter-builders.mjs") },
            { find: /^mx-global$/, replacement: own("./lib/mocks/mx-global.mjs") }
        ]
    },
    test: {
        include: ["component-tests/**/*.spec.{ts,tsx}"],
        setupFiles: [own("./lib/setup.mjs"), ...(existsSync(localSetup) ? [localSetup] : [])],
        restoreMocks: true,
        // On GitHub Actions: annotate failures in the PR diff and write `.ctrf/component.json` for the job summary.
        // Vitest's own job summary is off: every widget runs Vitest on its own, so it would repeat once per widget.
        reporters: process.env.GITHUB_ACTIONS
            ? ["default", ["github-actions", { jobSummary: { enabled: false } }], new CtrfReporter()]
            : ["default"],
        includeTaskLocation: !!process.env.GITHUB_ACTIONS,
        browser: {
            enabled: true,
            headless: true,
            provider: playwright({
                launchOptions: { args: cameraArgs },
                ...(timezoneId ? { contextOptions: { timezoneId } } : {})
            }),
            instances: [{ browser: "chromium" }],
            viewport: { width: 1280, height: 800 },
            commands: { dragBy, stubRequests, clearStubs },
            screenshotFailures: !process.env.CI
        }
    }
});
