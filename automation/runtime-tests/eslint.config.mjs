import globals from "globals";
import config from "@mendix/eslint-config-web-widgets/widget-ts.mjs";

export default [
    ...config,
    {
        files: ["fake-harness/**/*.js"],
        languageOptions: { globals: globals.browser }
    }
];
