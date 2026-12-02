import { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import { stubRequests } from "@mendix/component-tests/network";
import { actionValue, dynamic } from "@mendix/widget-plugin-test-utils";
import Maps from "../src/Maps";
import { mockContainerProps } from "../src/utils/mock-container-props";
import type { MapProviderEnum, MapsContainerProps, MarkersType } from "../typings/MapsProps";

const MAP_WIDTH = 600;
const MAP_HEIGHT = 400;

type LatLng = [lat: number, lng: number];

const ROTTERDAM: LatLng = [51.92, 4.48];
const UTRECHT: LatLng = [52.09, 5.12];
const AMSTERDAM: LatLng = [52.37, 4.9];
const PARIS: LatLng = [48.86, 2.35];
const BERLIN: LatLng = [52.52, 13.4];

interface Tile {
    z: number;
    x: number;
    y: number;
    rect: DOMRect;
}

function marker(title: string, [lat, lng]: LatLng, patch: Partial<MarkersType> = {}): MarkersType {
    return {
        locationType: "latlng",
        latitude: dynamic.available(String(lat)),
        longitude: dynamic.available(String(lng)),
        title: dynamic.available(title),
        markerStyle: "default",
        ...patch
    };
}

function pngBase64(size: number): string {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#cde";
    context.fillRect(0, 0, size, size);
    return canvas.toDataURL("image/png").split(",")[1];
}

async function stubTiles(pattern: RegExp, size = 256): Promise<void> {
    await stubRequests(pattern, { contentType: "image/png", base64: pngBase64(size) });
}

async function renderMaps(
    patch: Partial<MapsContainerProps>,
    width: number | string = MAP_WIDTH
): Promise<RenderResult> {
    const props = mockContainerProps({
        mapProvider: "openStreet",
        zoom: "city",
        widthUnit: "percentage",
        width: 100,
        heightUnit: "pixels",
        height: MAP_HEIGHT,
        ...patch
    });
    const Page = (): ReactElement => (
        <div id="map-host" style={{ width }}>
            <Maps {...props} />
        </div>
    );
    return render(<Page />);
}

function mapRect(screen: RenderResult): DOMRect {
    return screen.container.querySelector(".widget-leaflet-maps")!.getBoundingClientRect();
}

// Tile URLs end in {z}/{x}/{y}, the slippy map tile scheme every provider here uses.
function loadedTiles(screen: RenderResult): Tile[] {
    return Array.from(screen.container.querySelectorAll<HTMLImageElement>("img.leaflet-tile-loaded")).map(img => {
        const [, z, x, y] = img.src.match(/\/(\d+)\/(\d+)\/(\d+)(?:[/.?]|$)/)!.map(Number);
        return { z, x, y, rect: img.getBoundingClientRect() };
    });
}

async function waitForTiles(screen: RenderResult): Promise<void> {
    await expect
        .poll(() => {
            const all = screen.container.querySelectorAll(".leaflet-tile").length;
            return all > 0 && screen.container.querySelectorAll(".leaflet-tile-loaded").length === all;
        })
        .toBe(true);
}

function coveredByTiles(screen: RenderResult, x: number, y: number): boolean {
    return loadedTiles(screen).some(({ rect }) => x >= rect.left && x < rect.right && y >= rect.top && y < rect.bottom);
}

function tilesCoverMap(screen: RenderResult): boolean {
    const map = mapRect(screen);
    const steps = [0.02, 0.25, 0.5, 0.75, 0.98];
    return steps.every(fx =>
        steps.every(fy => coveredByTiles(screen, map.left + fx * map.width, map.top + fy * map.height))
    );
}

// Where the location is on screen, read from a loaded tile with the Web Mercator tile formulas
// (https://wiki.openstreetmap.org/wiki/Slippy_map_tilenames), so it holds whatever the map's own projection does.
function pointOnTiles(screen: RenderResult, [lat, lng]: LatLng): { x: number; y: number } {
    const { z, x, y, rect } = loadedTiles(screen)[0];
    const n = 2 ** z;
    const latRad = (lat * Math.PI) / 180;
    const tileX = ((lng + 180) / 360) * n;
    const tileY = ((1 - Math.asinh(Math.tan(latRad)) / Math.PI) / 2) * n;
    return { x: rect.left + (tileX - x) * rect.width, y: rect.top + (tileY - y) * rect.height };
}

function markerIcon(screen: RenderResult, title: string): HTMLElement {
    return screen.getByTitle(title).element() as HTMLElement;
}

// The default pin points at its location with the middle of its bottom edge.
function pinTip(screen: RenderResult, title: string): { x: number; y: number } {
    const rect = markerIcon(screen, title).getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.bottom };
}

function inMap(screen: RenderResult, title: string): boolean {
    const map = mapRect(screen);
    const icon = markerIcon(screen, title).getBoundingClientRect();
    return icon.left >= map.left && icon.right <= map.right && icon.top >= map.top && icon.bottom <= map.bottom;
}

describe("Maps (Leaflet)", () => {
    test.each<[MapProviderEnum, RegExp, number]>([
        ["openStreet", /^https:\/\/[abc]\.tile\.osm\.org\//, 256],
        ["mapBox", /^https:\/\/api\.mapbox\.com\/styles\/v1\/mapbox\/streets-v11\/tiles\/.*access_token=KEY-1/, 512],
        ["hereMaps", /^https:\/\/\d\.base\.maps\.cit\.api\.here\.com\/maptile\/.*apiKey=KEY-1/, 256]
    ])("draws markers on their coordinates on %s tiles", async (mapProvider, tileUrl, tileSize) => {
        await stubTiles(tileUrl, tileSize);
        const screen = await renderMaps({
            mapProvider,
            apiKeyExp: dynamic.available("KEY-1"),
            markers: [marker("Rotterdam", ROTTERDAM), marker("Utrecht", UTRECHT)]
        });

        await expect.element(screen.getByTitle("Utrecht")).toBeVisible();
        await waitForTiles(screen);

        expect(loadedTiles(screen)[0].rect.width).toBe(tileSize);
        expect(tilesCoverMap(screen)).toBe(true);
        for (const [title, location] of [
            ["Rotterdam", ROTTERDAM],
            ["Utrecht", UTRECHT]
        ] as const) {
            const expected = pointOnTiles(screen, location);
            const tip = pinTip(screen, title);
            expect(Math.abs(tip.x - expected.x)).toBeLessThanOrEqual(1);
            expect(Math.abs(tip.y - expected.y)).toBeLessThanOrEqual(1);
        }
    });

    test("zooms to show every marker with automatic zoom", async () => {
        await stubTiles(/tile\.osm\.org/);
        const screen = await renderMaps({
            zoom: "automatic",
            markers: [marker("Amsterdam", AMSTERDAM), marker("Paris", PARIS), marker("Berlin", BERLIN)]
        });

        await expect.element(screen.getByTitle("Berlin")).toBeVisible();
        await waitForTiles(screen);

        expect(inMap(screen, "Amsterdam")).toBe(true);
        expect(inMap(screen, "Paris")).toBe(true);
        expect(inMap(screen, "Berlin")).toBe(true);
        // As close as possible: one zoom level further doubles the spread, which would no longer fit.
        const tips = ["Amsterdam", "Paris", "Berlin"].map(title => pinTip(screen, title));
        const map = mapRect(screen);
        const spreadX = Math.max(...tips.map(t => t.x)) - Math.min(...tips.map(t => t.x));
        const spreadY = Math.max(...tips.map(t => t.y)) - Math.min(...tips.map(t => t.y));
        expect(Math.max(spreadX / map.width, spreadY / map.height)).toBeGreaterThan(0.5);
    });

    test("keeps a fixed zoom level and centers the markers", async () => {
        await stubTiles(/tile\.osm\.org/);
        const screen = await renderMaps({
            zoom: "city",
            markers: [marker("Amsterdam", AMSTERDAM), marker("Paris", PARIS), marker("Berlin", BERLIN)]
        });

        await expect.poll(() => screen.container.querySelectorAll(".leaflet-marker-icon").length).toBe(3);
        await waitForTiles(screen);

        expect(inMap(screen, "Paris") && inMap(screen, "Berlin")).toBe(false);
        const map = mapRect(screen);
        const center = pointOnTiles(screen, [(PARIS[0] + BERLIN[0]) / 2, (PARIS[1] + BERLIN[1]) / 2]);
        expect(Math.abs(center.x - (map.left + map.width / 2))).toBeLessThanOrEqual(1);
        expect(Math.abs(center.y - (map.top + map.height / 2))).toBeLessThanOrEqual(1);
    });

    test("opens the marker's title in a popup above it and runs its action from there", async () => {
        await stubTiles(/tile\.osm\.org/);
        const onClick = actionValue();
        const screen = await renderMaps({ markers: [marker("Rotterdam", ROTTERDAM, { onClick })] });
        await expect.element(screen.getByTitle("Rotterdam")).toBeVisible();

        await screen.getByTitle("Rotterdam").click();

        const popup = screen.getByText("Rotterdam");
        await expect.element(popup).toBeVisible();
        const tip = pinTip(screen, "Rotterdam");
        const popupRect = screen.container.querySelector(".leaflet-popup")!.getBoundingClientRect();
        expect(popupRect.bottom).toBeLessThanOrEqual(tip.y);
        expect(popupRect.left + popupRect.width / 2).toBeCloseTo(tip.x, -1);
        expect(onClick.execute).not.toHaveBeenCalled();

        await popup.click();

        expect(onClick.execute).toHaveBeenCalledTimes(1);
    });

    test("runs the action of a marker without a title when it is clicked", async () => {
        await stubTiles(/tile\.osm\.org/);
        const onClick = actionValue();
        const screen = await renderMaps({ markers: [marker("", ROTTERDAM, { onClick })] });
        const icon = screen.getByRole("button", { name: "Marker" });
        await expect.element(icon).toBeVisible();

        await icon.click();

        expect(onClick.execute).toHaveBeenCalledTimes(1);
        expect(screen.container.querySelector(".leaflet-popup")).toBeNull();
    });

    test("zoom buttons load the next zoom level and spread the markers accordingly", async () => {
        await stubTiles(/tile\.osm\.org/);
        const screen = await renderMaps({ markers: [marker("Rotterdam", ROTTERDAM), marker("Utrecht", UTRECHT)] });
        await expect.element(screen.getByTitle("Utrecht")).toBeVisible();
        await waitForTiles(screen);
        const zoom = loadedTiles(screen)[0].z;
        const distance = (): number => pinTip(screen, "Utrecht").x - pinTip(screen, "Rotterdam").x;
        const before = distance();

        await screen.getByRole("button", { name: "Zoom in" }).click();

        await expect.poll(() => new Set(loadedTiles(screen).map(tile => tile.z))).toEqual(new Set([zoom + 1]));
        await waitForTiles(screen);
        expect(tilesCoverMap(screen)).toBe(true);
        expect(distance()).toBeCloseTo(before * 2, -1);

        // Leaflet ignores zoom clicks while it animates the previous zoom.
        await screen.getByRole("button", { name: "Zoom out" }).click();
        await expect.poll(() => new Set(loadedTiles(screen).map(tile => tile.z))).toEqual(new Set([zoom]));
        await screen.getByRole("button", { name: "Zoom out" }).click();

        await expect.poll(() => new Set(loadedTiles(screen).map(tile => tile.z))).toEqual(new Set([zoom - 1]));
        expect(distance()).toBeCloseTo(before / 2, -1);
    });

    test("fills its container and shows tiles across it after a window resize", async () => {
        await page.viewport(800, 800);
        await stubTiles(/tile\.osm\.org/);
        const screen = await renderMaps({ heightUnit: "percentageOfWidth", height: 50 }, "100%");
        await waitForTiles(screen);
        expect(mapRect(screen).width).toBeCloseTo(800, 0);
        expect(mapRect(screen).height).toBeCloseTo(400, 0);

        await page.viewport(1280, 800);

        await expect.poll(() => mapRect(screen).width).toBeCloseTo(1280, 0);
        expect(mapRect(screen).height).toBeCloseTo(640, 0);
        await expect.poll(() => tilesCoverMap(screen)).toBe(true);
    });

    // Known bug: Leaflet only measures the map on window resize, and the widget doesn't tell it when its container
    // changes size (a sidebar or tab opening), so the newly exposed area stays empty.
    test.fails("shows tiles across the map after its container widens", async () => {
        await stubTiles(/tile\.osm\.org/);
        const screen = await renderMaps({ markers: [marker("Rotterdam", ROTTERDAM)] }, 400);
        await waitForTiles(screen);

        document.getElementById("map-host")!.style.width = "1000px";

        expect(mapRect(screen).width).toBeCloseTo(1000, 0);
        await expect.poll(() => tilesCoverMap(screen), { timeout: 2000 }).toBe(true);
    });

    test("has no accessibility violations with markers and controls", async () => {
        await stubTiles(/tile\.osm\.org/);
        const screen = await renderMaps({
            attributionControl: true,
            markers: [marker("Rotterdam", ROTTERDAM), marker("Utrecht", UTRECHT)]
        });
        await expect.element(screen.getByTitle("Utrecht")).toBeVisible();
        await waitForTiles(screen);

        await expectAccessible(screen.container.querySelector(".widget-maps")!);
    });
});
