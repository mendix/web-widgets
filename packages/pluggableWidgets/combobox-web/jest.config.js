const { join } = require("path");
const baseConfig = require("@mendix/pluggable-widgets-tools/test-config/jest.config.js");

module.exports = {
    ...baseConfig,
    moduleNameMapper: {
        ...baseConfig.moduleNameMapper,
        // Builds filter conditions a fake datasource can apply; the tools' mock returns nothing.
        "mendix/filters/builders":
            require.resolve("@mendix/widget-plugin-test-utils/__mocks__/mendix/filters/builders.js")
    },
    setupFilesAfterEnv: [...baseConfig.setupFilesAfterEnv, join(__dirname, "jest.setup.ts")]
};
