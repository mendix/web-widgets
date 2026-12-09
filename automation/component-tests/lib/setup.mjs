import themeCss from "@mendix/component-tests/theme.css?inline";
import { afterEach, vi } from "vitest";
import { commands } from "vitest/browser";

// A Mendix app loads the theme after the widgets' styles, so the theme wins over a widget rule of the same
// specificity. Keep it the last stylesheet while the spec's imports add theirs.
const theme = document.createElement("style");
theme.dataset.mendixTheme = "";
theme.textContent = themeCss;
document.head.append(theme);
new MutationObserver(() => {
    if (document.head.lastElementChild !== theme) {
        document.head.append(theme);
    }
}).observe(document.head, { childList: true });

// @mendix/widget-plugin-test-utils builds its mocks with the global `jest.fn()`; `vi` has the same API.
globalThis.jest = vi;

afterEach(() => commands.clearStubs());
