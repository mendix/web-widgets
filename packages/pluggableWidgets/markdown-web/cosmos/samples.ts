/** Texts a developer might store in the attribute, for the Overview. */
export const samples: Record<string, string> = {
    "Release notes": [
        "# Release notes",
        "",
        "Version **2.4** brings *three* changes:",
        "",
        "1. Faster search",
        "2. A new `export` button",
        "3. Fixes for [reported issues](https://docs.mendix.com)",
        "",
        "> Upgrade before the end of the month.",
        "",
        "| Area | Status |",
        "| --- | --- |",
        "| Search | Done |",
        "| Export | In review |"
    ].join("\n"),
    "Help article": [
        "## Reset your password",
        "",
        "1. Open **Account settings**.",
        "2. Choose *Security*.",
        "3. Select **Reset password** and follow the steps.",
        "",
        "- The link works for 24 hours.",
        "- Use at least 12 characters.",
        "",
        "Still stuck? Write to support@example.com."
    ].join("\n"),
    "Code and math": [
        "### Distance",
        "",
        "The distance is $d = \\sqrt{x^2 + y^2}$, and in code:",
        "",
        "```js",
        "const d = Math.sqrt(x ** 2 + y ** 2);",
        "```",
        "",
        "Water is H~2~O and the area of a square is a^2^."
    ].join("\n")
};
