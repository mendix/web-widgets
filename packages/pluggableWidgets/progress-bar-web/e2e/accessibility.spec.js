import { test, expect } from "@mendix/run-e2e/fixtures";

test.describe("Progress Bar accessibility", () => {
    test("exposes a named progressbar with its value", async ({ page }) => {
        await page.goto("p/displayPercentage");

        const progressBar = page.locator(".mx-name-progressBar1").getByRole("progressbar", { name: "Progress" });
        await expect(progressBar).toHaveAttribute("aria-valuetext", "45%");
        await expect(progressBar).toHaveAttribute("aria-valuenow", /\d/);
    });
});
