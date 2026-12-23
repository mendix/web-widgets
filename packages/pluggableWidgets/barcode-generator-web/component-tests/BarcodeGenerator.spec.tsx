import { Big } from "big.js";
import { describe, expect, test, vi } from "vitest";
import { render, RenderResult } from "vitest-browser-react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import BarcodeGenerator from "../src/BarcodeGenerator";
import { barcodeGeneratorTextDefaults } from "../src/texts/system-texts.defaults";
import type { BarcodeGeneratorContainerProps } from "../typings/BarcodeGeneratorProps";

// A valid EAN-13 (check digit 7), the example from GS1's specification.
const EAN13_VALUE = "5901234123457";
// An EAN-13 symbol is 95 modules wide: guards 3 + 5 + 3 and twelve 7-module digits.
const EAN13_MODULES = 95;

type Raster = { width: number; height: number; dark: (x: number, y: number) => boolean };

function barcodeProps(patch: Partial<BarcodeGeneratorContainerProps> = {}): BarcodeGeneratorContainerProps {
    return {
        name: "barcodeGenerator1",
        class: "",
        codeValue: dynamic.available(EAN13_VALUE),
        codeFormat: "Custom",
        customCodeFormat: "EAN13",
        texts: mockTexts(barcodeGeneratorTextDefaults, { downloadButtonAriaLabel: "Download barcode" }),
        allowDownload: false,
        downloadFileName: dynamic.available(""),
        buttonPosition: "bottom",
        enableEan128: false,
        enableFlat: false,
        lastChar: "",
        enableMod43: false,
        addonFormat: "None",
        addonValue: dynamic.unavailable(),
        addonSpacing: 20,
        qrLevel: "L",
        qrSize: 128,
        dmGs1Mode: false,
        dmShape: "square",
        dmSize: 128,
        logLevel: "None",
        displayValue: false,
        showAsCard: false,
        codeWidth: 2,
        codeHeight: 80,
        codeMargin: 10,
        qrMargin: 2,
        dmMargin: 0,
        qrTitle: dynamic.available("QR code"),
        showTitle: false,
        qrOverlay: false,
        qrOverlaySrc: dynamic.unavailable(),
        qrOverlayCenter: true,
        qrOverlayX: 0,
        qrOverlayY: 0,
        qrOverlayHeight: 24,
        qrOverlayWidth: 24,
        qrOverlayOpacity: new Big(1),
        qrOverlayExcavate: true,
        ...patch
    };
}

async function renderCode(props: BarcodeGeneratorContainerProps, width = 600): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width }}>
            <BarcodeGenerator {...props} />
        </div>
    );
    await expect.poll(() => drawing(screen)?.getBoundingClientRect().width ?? 0).toBeGreaterThan(0);
    return screen;
}

function drawing(screen: RenderResult): SVGSVGElement | null {
    return screen.container.querySelector<SVGSVGElement>(".barcode-generator svg");
}

function rect(screen: RenderResult): DOMRect {
    return drawing(screen)!.getBoundingClientRect();
}

async function rasterizeImage(source: string, width: number, height: number): Promise<Raster> {
    const image = new Image(width, height);
    image.src = source;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0, width, height);
    const { data } = context.getImageData(0, 0, width, height);
    return {
        width,
        height,
        dark: (x, y) => {
            const i = (Math.floor(y) * width + Math.floor(x)) * 4;
            return data[i + 3] > 128 && data[i] + data[i + 1] + data[i + 2] < 3 * 128;
        }
    };
}

// Paints the SVG at the size it takes on screen.
function rasterize(screen: RenderResult): Promise<Raster> {
    const { width, height } = rect(screen);
    const clone = drawing(screen)!.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", String(width));
    clone.setAttribute("height", String(height));
    const source = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
    return rasterizeImage(source, Math.round(width), Math.round(height));
}

// Left-hand odd parity (L) patterns from ISO/IEC 15420; R is L inverted, G is R reversed.
const L_CODES = [
    "0001101",
    "0011001",
    "0010011",
    "0111101",
    "0100011",
    "0110001",
    "0101111",
    "0111011",
    "0110111",
    "0001011"
];
const R_CODES = L_CODES.map(code => [...code].map(bit => (bit === "1" ? "0" : "1")).join(""));
const G_CODES = R_CODES.map(code => [...code].reverse().join(""));
// The first digit is not drawn; it is the parity pattern of the six left digits.
const FIRST_DIGIT_PARITY = [
    "LLLLLL",
    "LLGLGG",
    "LLGGLG",
    "LLGGGL",
    "LGLLGG",
    "LGGLLG",
    "LGGGLG",
    "LGGGGL",
    "LGLGLG",
    "LGLGGL"
];

// Reads a scan line across the middle of the bars, like a scanner, given the module width in px.
function scanEan13(raster: Raster, moduleWidth: number): { value: string; start: number } {
    const y = raster.height / 2;
    let start = 0;
    while (start < raster.width && !raster.dark(start, y)) {
        start++;
    }
    const bits = Array.from({ length: EAN13_MODULES }, (_, i) =>
        raster.dark(start + (i + 0.5) * moduleWidth, y) ? "1" : "0"
    ).join("");
    expect(bits.slice(0, 3), "start guard").toBe("101");
    expect(bits.slice(45, 50), "center guard").toBe("01010");
    expect(bits.slice(92), "end guard").toBe("101");

    let parity = "";
    let digits = "";
    for (let i = 0; i < 6; i++) {
        const code = bits.slice(3 + i * 7, 10 + i * 7);
        const asL = L_CODES.indexOf(code);
        parity += asL >= 0 ? "L" : "G";
        digits += asL >= 0 ? asL : G_CODES.indexOf(code);
    }
    for (let i = 0; i < 6; i++) {
        digits += R_CODES.indexOf(bits.slice(50 + i * 7, 57 + i * 7));
    }
    return { value: `${FIRST_DIGIT_PARITY.indexOf(parity)}${digits}`, start };
}

// The length of the first data bar (guard bars are drawn longer), measured down its center.
function dataBarHeight(raster: Raster, start: number, moduleWidth: number): number {
    const module = Array.from({ length: 42 }, (_, i) => i + 3).find(i =>
        raster.dark(start + (i + 0.5) * moduleWidth, raster.height / 2)
    )!;
    const x = start + (module + 0.5) * moduleWidth;
    let height = 0;
    for (let y = 0; y < raster.height; y++) {
        height += raster.dark(x, y) ? 1 : 0;
    }
    return height;
}

// Samples the center of every module of a square symbol that is `modules` wide, quiet zone included.
async function moduleGrid(screen: RenderResult, modules: number): Promise<boolean[][]> {
    const raster = await rasterize(screen);
    const size = raster.width / modules;
    return Array.from({ length: modules }, (_, row) =>
        Array.from({ length: modules }, (_, col) => raster.dark((col + 0.5) * size, (row + 0.5) * size))
    );
}

// ISO/IEC 18004: a 7x7 finder (dark ring, light ring, 3x3 dark core) in three corners, a light separator around
// each, and timing patterns on row and column 6 that alternate between the finders.
function expectQrStructure(grid: boolean[][], quietZone: number): void {
    const n = grid.length - quietZone * 2;
    const at = (row: number, col: number): boolean => grid[row + quietZone][col + quietZone];
    const finder = (row: number, col: number): boolean => {
        const ring = Math.max(Math.abs(row - 3), Math.abs(col - 3));
        return ring !== 2;
    };
    for (const [top, left] of [
        [0, 0],
        [0, n - 7],
        [n - 7, 0]
    ]) {
        for (let r = 0; r < 7; r++) {
            for (let c = 0; c < 7; c++) {
                expect(at(top + r, left + c), `finder at ${top},${left} module ${r},${c}`).toBe(finder(r, c));
            }
        }
    }
    for (let i = 0; i < 8; i++) {
        expect(at(7, i), "separator").toBe(false);
        expect(at(i, n - 8), "separator").toBe(false);
        expect(at(n - 8, i), "separator").toBe(false);
    }
    for (let i = 8; i < n - 8; i++) {
        expect(at(6, i), `timing row at ${i}`).toBe(i % 2 === 0);
        expect(at(i, 6), `timing column at ${i}`).toBe(i % 2 === 0);
    }
    for (let i = 0; i < grid.length; i++) {
        for (let q = 0; q < quietZone; q++) {
            expect(grid[q][i] || grid[i][q] || grid[grid.length - 1 - q][i] || grid[i][grid.length - 1 - q]).toBe(
                false
            );
        }
    }
}

describe("BarcodeGenerator", () => {
    test("draws an EAN-13 barcode that a scan line reads back as the value, with modules of the configured width", async () => {
        const screen = await renderCode(barcodeProps({ codeWidth: 3, codeHeight: 80, codeMargin: 10 }));

        const raster = await rasterize(screen);
        const { value, start } = scanEan13(raster, 3);

        expect(value).toBe(EAN13_VALUE);
        expect(start).toBe(10);
        expect(rect(screen).width).toBeCloseTo(EAN13_MODULES * 3 + 2 * 10, 0);
        expect(dataBarHeight(raster, start, 3)).toBe(80);
    });

    test("scales down to fit a container narrower than the barcode, keeping its proportions", async () => {
        const props = barcodeProps({ codeWidth: 4, codeHeight: 100, codeMargin: 10 });
        const fullWidth = EAN13_MODULES * 4 + 2 * 10;
        const wide = await renderCode(props);
        expect(rect(wide).width).toBeCloseTo(fullWidth, 0);
        const fullHeight = rect(wide).height;
        await wide.unmount();

        const screen = await renderCode(props, 200);

        expect(rect(screen).width).toBeCloseTo(200, 0);
        expect(rect(screen).height).toBeCloseTo((fullHeight * 200) / fullWidth, 0);
        expect(scanEan13(await rasterize(screen), (4 * 200) / fullWidth).value).toBe(EAN13_VALUE);
    });

    // Byte mode capacity at level L is 17 characters in version 1 (21 modules) and 32 in version 2 (25 modules);
    // at level H, version 3 (29 modules) is the first that holds 17. Lowercase letters force byte mode.
    test("draws a QR code at the configured size, with more modules for a longer value or a higher level", async () => {
        const qr = (value: string, level: "L" | "H"): BarcodeGeneratorContainerProps =>
            barcodeProps({ codeFormat: "QRCode", codeValue: dynamic.available(value), qrLevel: level, qrSize: 250 });
        const cases: Array<[string, "L" | "H", number]> = [
            ["abcdefghijklmnopq", "L", 21],
            ["abcdefghijklmnopqr", "L", 25],
            ["abcdefghijklmnopq", "H", 29]
        ];

        for (const [value, level, modules] of cases) {
            const screen = await renderCode(qr(value, level));
            expect(rect(screen).width).toBeCloseTo(250, 0);
            expect(rect(screen).height).toBeCloseTo(250, 0);
            expectQrStructure(await moduleGrid(screen, modules + 2 * 2), 2);
            await screen.unmount();
        }
    });

    // ISO/IEC 16022: a solid L on the left and bottom edges, alternating modules along the top and right.
    // Two digits pack into one codeword: 6 digits fill the 3 codewords of a 10x10 symbol, 8 need a 12x12.
    test("draws a Data Matrix at the configured size, with more modules for a longer value", async () => {
        for (const [value, modules] of [
            ["123456", 10],
            ["12345678", 12]
        ] as const) {
            const screen = await renderCode(
                barcodeProps({ codeFormat: "DataMatrix", codeValue: dynamic.available(value), dmSize: 120 })
            );
            expect(rect(screen).width).toBeCloseTo(120, 0);
            expect(rect(screen).height).toBeCloseTo(120, 0);

            const grid = await moduleGrid(screen, modules);
            for (let i = 0; i < modules; i++) {
                expect(grid[i][0], `left edge at ${i}`).toBe(true);
                expect(grid[modules - 1][i], `bottom edge at ${i}`).toBe(true);
                expect(grid[0][i], `top edge at ${i}`).toBe(i % 2 === 0);
                expect(grid[i][modules - 1], `right edge at ${i}`).toBe((modules - 1 - i) % 2 === 0);
            }
            await screen.unmount();
        }
    });

    test("downloads a PNG at twice the drawn size that reads back as the value", async () => {
        const blobs: Blob[] = [];
        const createObjectURL = URL.createObjectURL.bind(URL);
        vi.spyOn(URL, "createObjectURL").mockImplementation(blob => {
            blobs.push(blob as Blob);
            return createObjectURL(blob);
        });
        const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
        const screen = await renderCode(barcodeProps({ allowDownload: true, codeWidth: 2, codeMargin: 10 }));

        await screen.getByRole("button", { name: "Download barcode" }).click();

        await expect.poll(() => click).toHaveBeenCalledTimes(1);
        const link = click.mock.contexts[0] as HTMLAnchorElement;
        expect(link.download).toMatch(/\.png$/);
        const png = blobs.find(blob => blob.type === "image/png")!;
        const bitmap = await createImageBitmap(png);
        expect(bitmap.width).toBeCloseTo(rect(screen).width * 2, 0);
        expect(bitmap.height).toBeCloseTo(rect(screen).height * 2, 0);
        const source = URL.createObjectURL(png);
        expect(scanEan13(await rasterizeImage(source, bitmap.width, bitmap.height), 4).value).toBe(EAN13_VALUE);
    });
});
