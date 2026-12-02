import axe from "axe-core";

// All WCAG 2.0–2.2 A and AA rules. axe runs the rules that have any of these tags.
const WCAG_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

export async function axeViolations(context, options = {}) {
    const { tags = WCAG_AA, rules } = options;
    const result = await axe.run(context, {
        runOnly: { type: "tag", values: tags },
        rules,
        resultTypes: ["violations"]
    });
    return result.violations;
}

function describe(violations) {
    return violations
        .map(v => {
            const nodes = v.nodes.map(
                node => `    ${node.target.join(" ")}\n      ${node.failureSummary.replace(/\n/g, "\n      ")}`
            );
            return `${v.id} (${v.impact}): ${v.help}\n${nodes.join("\n")}`;
        })
        .join("\n");
}

export async function expectAccessible(context, options) {
    const violations = await axeViolations(context, options);
    if (violations.length > 0) {
        throw new Error(`Accessibility violations:\n${describe(violations)}`);
    }
}
