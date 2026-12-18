// The component tests' Vite setup, without the Vitest part. Cosmos sets `root` to the widget's cosmos/ folder.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import config from "../../vitest.config.mjs";
import { themeConfig } from "../theme.mjs";

const own = path => fileURLToPath(new URL(path, import.meta.url));
const vite = { ...config };
delete vite.test;

// A Mendix app serves Atlas's fonts and images from /resources. The component tests skip them for a stable text width,
// but a catalogue should look like an app, so the Atlas release's public folder is served the same way.
const packageDir = process.cwd();
const { coreVersion } = themeConfig(JSON.parse(readFileSync(join(packageDir, "package.json"), "utf8")), packageDir);
const atlasPublic = join(own("../../node_modules/.cache/theme/releases"), `atlas-core-v${coreVersion}`, "public");

// In a Mendix app every widget is its own bundle, so each has its own copy of brandi. The catalogue runs all widgets in
// one page, and brandi keeps `injected()` settings per class: two widgets that set up the same shared class with their
// own tokens would overwrite each other. A query on the module URL gives each widget its own instance.
const isolateBrandi = {
    name: "isolate-brandi-per-widget",
    enforce: "pre",
    async resolveId(source, importer, options) {
        const widget =
            source === "brandi" && importer ? /\/pluggableWidgets\/([^/]+)\//.exec(importer)?.[1] : undefined;
        const resolved = widget && (await this.resolve(source, importer, { ...options, skipSelf: true }));
        return resolved
            ? { ...resolved, id: `${resolved.id}${resolved.id.includes("?") ? "&" : "?"}widget=${widget}` }
            : null;
    }
};

// shifty is CommonJS with __esModule and no default export. The widget build falls back to the module itself for
// `import shifty from "shifty"`, the dev server does not, so the default import is read from the namespace instead.
const shiftyDefaultImport = {
    name: "shifty-default-import",
    enforce: "pre",
    transform(code, id) {
        if (id.includes("/node_modules/") || !/import\s+\w+\s*,\s*\{[^}]*\}\s*from\s*["']shifty["']/.test(code)) {
            return null;
        }
        return code.replace(
            /import\s+(\w+)\s*,\s*(\{[^}]*\})\s*from\s*["']shifty["'];?/,
            'import * as $1 from "shifty"; import $2 from "shifty";'
        );
    }
};

// The dev server sends no Content-Type for Office files, and widgets such as the document viewer pick their viewer from it.
const officeTypes = {
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
};
const officeContentTypes = {
    name: "office-content-types",
    configureServer(server) {
        server.middlewares.use((request, response, next) => {
            const extension = /\.(docx|xlsx)(\?|$)/.exec(request.url ?? "")?.[1];
            if (extension) {
                response.setHeader("Content-Type", officeTypes[extension]);
            }
            next();
        });
    }
};

export default {
    ...vite,
    ...(existsSync(atlasPublic) && { publicDir: atlasPublic }),
    plugins: [...vite.plugins, isolateBrandi, shiftyDefaultImport, officeContentTypes],
    resolve: {
        ...vite.resolve,
        alias: [
            // The test mocks use `vi`, which only exists inside Vitest.
            { find: /^mendix\/filters\/builders$/, replacement: own("./filter-builders.mjs") },
            ...vite.resolve.alias
        ]
    }
};
