import { ar } from "date-fns/locale";
import { test, expect } from "@mendix/run-e2e/fixtures";
import { waitForMendixApp } from "@mendix/run-e2e/mendix-helpers";

// The session locale shape is internal to the Mendix runtime, so this checks the rendered
// names against the live session data: it fails when the runtime renames or moves them.
test.describe("datagrid-date-filter-web session locale", () => {
    test("shows the month and weekday names of the session locale", async ({ browser }) => {
        const context = await browser.newContext({ locale: "ar-IQ" });
        const page = await context.newPage();

        try {
            await page.goto("/p/datagrid-date-filter");
            await waitForMendixApp(page);

            const sessionLocale = await page.evaluate(() => window.mx.session.getConfig().locale);
            expect(sessionLocale.languageTag).toMatch(/^ar-IQ/);
            expect(sessionLocale.dates?.months).toHaveLength(12);
            expect(sessionLocale.dates?.shortWeekdays).toHaveLength(7);

            const { months, shortWeekdays } = sessionLocale.dates;
            const dateLibraryMonths = months.map((_, month) =>
                ar.localize.month(month, { width: "wide", context: "standalone" })
            );
            expect(months).not.toEqual(dateLibraryMonths);

            await page.locator(".mx-name-datagrid1 .btn-calendar").first().click();
            const calendar = page.locator(".react-datepicker");
            await expect(calendar).toBeVisible();

            await expect(calendar.locator(".react-datepicker__month-select option")).toHaveText(months);

            const firstDay = sessionLocale.firstDayOfWeek;
            const weekdaysInCalendarOrder = [...shortWeekdays.slice(firstDay), ...shortWeekdays.slice(0, firstDay)];
            await expect(calendar.getByRole("columnheader").locator("[aria-hidden=true]")).toHaveText(
                weekdaysInCalendarOrder
            );
        } finally {
            await page.evaluate(() => window.mx?.session?.logout?.()).catch(() => {});
            await context.close();
        }
    });
});
