import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { setPackageJsonVersion } from "../bump-version.ts";

const packageJson = `{
    "name": "@mendix/charts-web",
    "version": "7.0.0",
    "copyright": "© Mendix Technology BV 2025. All rights reserved.",
    "marketplace": {
        "minimumMXVersion": "9.24.0",
        "appNumber": 105695
    },
    "dependencies": {
        "@mendix/area-chart-web": "workspace:*"
    }
}
`;

describe("setPackageJsonVersion", () => {
    it("changes only the version line", () => {
        const updated = setPackageJsonVersion(packageJson, "7.1.0");
        assert.equal(updated, packageJson.replace('"version": "7.0.0"', '"version": "7.1.0"'));
    });

    it("changes the top-level version when a nested object also has one", () => {
        const nestedFirst = `{
    "name": "x",
    "engines": { "version": "1.0.0" },
    "version": "2.0.0"
}
`;
        const updated = JSON.parse(setPackageJsonVersion(nestedFirst, "2.1.0"));
        assert.equal(updated.version, "2.1.0");
        assert.equal(updated.engines.version, "1.0.0");
    });

    it("refuses instead of changing a nested version first", () => {
        const nestedMultiLine = `{
    "name": "x",
    "engines": {
        "version": "1.0.0"
    },
    "version": "2.0.0"
}
`;
        assert.throws(() => setPackageJsonVersion(nestedMultiLine, "2.1.0"), /without changing other fields/);
    });

    it("throws when there is no version field", () => {
        assert.throws(() => setPackageJsonVersion(`{\n    "name": "x"\n}\n`, "1.0.0"), /no version field/);
    });
});
