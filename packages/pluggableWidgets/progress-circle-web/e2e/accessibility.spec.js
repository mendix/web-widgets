import { test, expect } from "@mendix/run-e2e/fixtures";
import { waitForMendixApp } from "@mendix/run-e2e/mendix-helpers";

test.describe("Progress Circle accessibility", () => {
    test("exposes a named progressbar whose value follows the attribute", async ({ page }) => {
        await page.goto("p/Playground");
        await waitForMendixApp(page);

        const progressCircle = page
            .locator(".mx-name-progressCirclePercentage")
            .getByRole("progressbar", { name: "Progress" });
        await expect(progressCircle).toBeVisible();

        await page.locator(".mx-name-textBoxProgress input").fill("67", { force: true });
        await page.locator(".mx-name-textBoxMaximumValue").click();
        await expect(progressCircle).toHaveAttribute("aria-valuetext", "67%");
        await expect(progressCircle).toHaveAttribute("aria-valuenow", /\d/);
    });
});
