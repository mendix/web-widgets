// The component tests' Vite setup, without the Vitest part. Cosmos sets `root` to the widget's cosmos/ folder.
import { fileURLToPath } from "node:url";
import config from "../../vitest.config.mjs";

const own = path => fileURLToPath(new URL(path, import.meta.url));
const vite = { ...config };
delete vite.test;

export default {
    ...vite,
    resolve: {
        ...vite.resolve,
        alias: [
            // The test mocks use `vi`, which only exists inside Vitest.
            { find: /^mendix\/filters\/builders$/, replacement: own("./filter-builders.mjs") },
            ...vite.resolve.alias
        ]
    }
};
