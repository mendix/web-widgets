// Loaded before every fixture: the same page setup as lib/setup.mjs gives the component tests.
import themeCss from "@mendix/component-tests/theme.css?inline";
import { fn } from "@vitest/spy";

// A Mendix app loads the theme after the widgets' styles, so the theme wins over a widget rule of the same
// specificity. Keep it the last stylesheet while fixtures add theirs.
const theme = document.createElement("style");
theme.dataset.mendixTheme = "";
theme.textContent = themeCss;
document.head.append(theme);
new MutationObserver(() => {
    if (document.head.lastElementChild !== theme) {
        document.head.append(theme);
    }
}).observe(document.head, { childList: true });

// @mendix/widget-plugin-test-utils builds its mocks with the global `jest.fn()`.
globalThis.jest = { fn };
