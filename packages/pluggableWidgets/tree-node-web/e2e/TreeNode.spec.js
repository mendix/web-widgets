import { AxeBuilder } from "@axe-core/playwright";
import { test, expect } from "@mendix/run-e2e/fixtures";
import { waitForMendixApp } from "@mendix/run-e2e/mendix-helpers";

async function navigateToV2Page(page) {
    await page.goto("/p/tree-node");
    await waitForMendixApp(page);
    await page.getByRole("menuitem", { name: "Tree Node V2" }).click();
    await waitForMendixApp(page);
}

function getTreeNodeHeaders(page) {
    return page.locator(".mx-name-treeNode1 .widget-tree-node-branch-header-value");
}

function getTreeNodeItem(page, name) {
    return page.locator(".mx-name-treeNode1").getByRole("treeitem", { name, exact: true });
}

async function toggleNode(item, expanded) {
    const body = item.locator(":scope > .widget-tree-node-body");
    await item.locator(".widget-tree-node-branch-header").first().click();
    // Clicks are ignored while the node is still loading its children
    await expect(item).toHaveAttribute("aria-expanded", String(expanded));
    // Inline height is removed once the animation ends
    await expect(body).not.toHaveAttribute("style", /height/);
    await (expanded ? expect(body).toBeVisible() : expect(body).toBeHidden());
}

test.describe("capabilities: expand", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("/p/tree-node");
        await waitForMendixApp(page);
    });

    test("expands a node", async ({ page }) => {
        const headers = await getTreeNodeHeaders(page);
        await headers.first().click();
        await expect(page.locator(".mx-name-treeNode1")).toHaveScreenshot(`treeNodeExpanded.png`, 0.1);
    });

    test("expands multiple nodes", async ({ page }) => {
        const headers = await getTreeNodeHeaders(page);
        await headers.nth(1).click();
        await headers.first().click();
        await expect(page.locator(".mx-name-treeNode1")).toHaveScreenshot(`treeNodeMultipleExpanded.png`, 0.1);
    });
});

test.describe("capabilities: collapse", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("/p/tree-node");
        await waitForMendixApp(page);
    });

    test("collapses a node", async ({ page }) => {
        const africa = getTreeNodeItem(page, "Africa");

        await toggleNode(africa, true);
        await toggleNode(africa, false);
        await expect(page.locator(".mx-name-treeNode1")).toHaveScreenshot(`treeNodeCollapsed.png`, 0.1);
    });

    test("collapses multiple nodes", async ({ page }) => {
        const africa = getTreeNodeItem(page, "Africa");
        const europe = getTreeNodeItem(page, "Europe");

        await toggleNode(europe, true);
        await toggleNode(africa, true);
        await toggleNode(africa, false);
        await toggleNode(europe, false);
        await expect(page.locator(".mx-name-treeNode1")).toHaveScreenshot(`treeNodeMultipleCollapsed.png`, 0.1);
    });
});

test.describe("v2: lazy loading (parentAssociation)", () => {
    test.beforeEach(async ({ page }) => {
        await navigateToV2Page(page);
    });

    test("renders only root nodes initially", async ({ page }) => {
        const widget = page.locator(".mx-name-treeNodeV2_1");
        await expect(widget.getByRole("treeitem", { name: "Electronics" })).toBeVisible();
        await expect(widget.getByRole("treeitem", { name: "Clothing" })).toBeVisible();
        await expect(widget.getByRole("treeitem", { name: "Books" })).toBeVisible();
        // root nodes start collapsed — verify via aria-expanded (children are CSS-clipped, not removed from DOM)
        await expect(widget.getByRole("treeitem", { name: "Electronics" })).toHaveAttribute("aria-expanded", "false");
        await expect(widget.getByRole("treeitem", { name: "Clothing" })).toHaveAttribute("aria-expanded", "false");
    });

    test("shows expand icon on nodes that have children", async ({ page }) => {
        const widget = page.locator(".mx-name-treeNodeV2_1");
        // Scope to the node's own header (first .widget-tree-node-branch-header) to avoid
        // matching icon containers from pre-loaded children nested inside the same treeitem.
        const electronicsIcon = widget
            .getByRole("treeitem", { name: "Electronics" })
            .locator(".widget-tree-node-branch-header")
            .first()
            .locator(".widget-tree-node-branch-header-icon-container");
        await expect(electronicsIcon).toBeVisible();
        // Books has no children — icon container is never rendered
        const booksIcon = widget
            .getByRole("treeitem", { name: "Books" })
            .locator(".widget-tree-node-branch-header")
            .first()
            .locator(".widget-tree-node-branch-header-icon-container");
        await expect(booksIcon).not.toBeVisible();
    });

    test("lazy loads children when a node is expanded", async ({ page }) => {
        const widget = page.locator(".mx-name-treeNodeV2_1");
        await widget
            .getByRole("treeitem", { name: "Electronics" })
            .locator(".widget-tree-node-branch-header")
            .first()
            .click();
        await expect(widget.getByRole("treeitem", { name: "Phones" })).toBeVisible();
        await expect(widget.getByRole("treeitem", { name: "Laptops" })).toBeVisible();
        await expect(widget.getByRole("treeitem", { name: "Tablets" })).toBeVisible();
    });

    test("lazy loads grandchildren when a nested node is expanded", async ({ page }) => {
        const widget = page.locator(".mx-name-treeNodeV2_1");
        await widget
            .getByRole("treeitem", { name: "Electronics" })
            .locator(".widget-tree-node-branch-header")
            .first()
            .click();
        const phonesItem = widget.getByRole("treeitem", { name: "Phones" });
        await expect(phonesItem).toBeVisible();
        await phonesItem.locator(".widget-tree-node-branch-header").first().click();
        // grandchildren load via network; assert Phones expanded (aria-expanded changes immediately)
        // then verify Android/iOS appear as treeitems in the DOM
        await expect(phonesItem).toHaveAttribute("aria-expanded", "true", { timeout: 8000 });
        await expect(widget.getByRole("treeitem", { name: "Android" })).toBeAttached({ timeout: 8000 });
        await expect(widget.getByRole("treeitem", { name: "iOS" })).toBeAttached({ timeout: 8000 });
    });

    test("collapses children when an expanded node is clicked again", async ({ page }) => {
        const widget = page.locator(".mx-name-treeNodeV2_1");
        const electronicsItem = widget.getByRole("treeitem", { name: "Electronics" });
        await electronicsItem.locator(".widget-tree-node-branch-header").first().click();
        await expect(widget.getByRole("treeitem", { name: "Phones" })).toBeVisible();
        await electronicsItem.locator(".widget-tree-node-branch-header").first().click();
        // Collapse is CSS-only (grid 0fr); assert via aria-expanded rather than child visibility
        await expect(electronicsItem).toHaveAttribute("aria-expanded", "false");
    });

    test("multiple root nodes can be expanded independently", async ({ page }) => {
        const widget = page.locator(".mx-name-treeNodeV2_1");
        await widget
            .getByRole("treeitem", { name: "Electronics" })
            .locator(".widget-tree-node-branch-header")
            .first()
            .click();
        await widget
            .getByRole("treeitem", { name: "Clothing" })
            .locator(".widget-tree-node-branch-header")
            .first()
            .click();
        await expect(widget.getByRole("treeitem", { name: "Phones" })).toBeVisible();
        await expect(widget.getByRole("treeitem", { name: "Men", exact: true })).toBeVisible();
        await expect(widget.getByRole("treeitem", { name: "Women" })).toBeVisible();
    });
});

test.describe("v2: startExpanded", () => {
    test.beforeEach(async ({ page }) => {
        await navigateToV2Page(page);
    });

    test("renders all nodes expanded when startExpanded is true", async ({ page }) => {
        const widget = page.locator(".mx-name-treeNodeV2_2");
        // All levels should be present with aria-expanded="true"
        await expect(widget.getByRole("treeitem", { name: "Electronics" }).first()).toBeVisible();
        // Phones has children — assert it is expanded
        await expect(widget.getByRole("treeitem", { name: "Phones" }).first()).toHaveAttribute(
            "aria-expanded",
            "true",
            {
                timeout: 8000
            }
        );
    });

    test("can still collapse nodes when startExpanded is true", async ({ page }) => {
        const widget = page.locator(".mx-name-treeNodeV2_2");
        const electronicsItem = widget.getByRole("treeitem", { name: "Electronics" }).first();
        await electronicsItem.locator(".widget-tree-node-branch-header").first().click();
        // Collapse is CSS-only (grid 0fr); assert via aria-expanded rather than child visibility
        await expect(electronicsItem).toHaveAttribute("aria-expanded", "false");
    });
});

test.describe("a11y testing:", () => {
    test("checks accessibility violations", async ({ page }) => {
        await page.goto("/p/tree-node");
        await waitForMendixApp(page);

        await page.locator(".mx-name-treeNode1").waitFor();
        const accessibilityScanResults = await new AxeBuilder({ page })
            .include(".mx-name-treeNode1")
            .withTags(["wcag21aa"])
            .exclude(".mx-name-navigationTree3")
            .analyze();

        expect(accessibilityScanResults.violations).toEqual([]);
    });
});
