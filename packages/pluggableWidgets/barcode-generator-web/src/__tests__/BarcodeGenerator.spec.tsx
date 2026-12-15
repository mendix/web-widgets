import "@testing-library/jest-dom";
import * as bwip from "@bwip-js/browser";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Big } from "big.js";
import JsBarcode from "jsbarcode";
import { WebImage } from "mendix";
import { forwardRef } from "react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { dynamic } from "@mendix/widget-plugin-test-utils";

// Mock JsBarcode
jest.mock("jsbarcode", () => jest.fn());

// Mock the QRCodeSVG component
jest.mock("qrcode.react", () => ({
    QRCodeSVG: forwardRef<SVGSVGElement, any>(({ value, size, level, marginSize, title, imageSettings }, ref) => (
        <div
            ref={ref as any}
            data-testid="qr-code"
            data-value={value}
            data-size={size}
            data-level={level}
            data-margin={marginSize}
            data-title={title}
            data-image={imageSettings ? "true" : "false"}
        >
            QR Code: {value}
        </div>
    ))
}));

// Mock download functionality
jest.mock("../utils/download-code", () => ({
    downloadCode: jest.fn()
}));

// Mock bwip-js (ESM-only, not resolvable in jest without transform)
jest.mock(
    "@bwip-js/browser",
    () => ({
        drawingSVG: jest.fn(() => ({})),
        datamatrix: jest.fn(() => "<svg data-testid='datamatrix'></svg>"),
        datamatrixrectangular: jest.fn(() => "<svg data-testid='datamatrix-rect'></svg>"),
        gs1datamatrix: jest.fn(() => "<svg data-testid='gs1datamatrix'></svg>"),
        gs1datamatrixrectangular: jest.fn(() => "<svg data-testid='gs1datamatrix-rect'></svg>")
    }),
    { virtual: true }
);

import {
    BarcodeGeneratorContainerProps,
    CodeFormatEnum,
    CustomCodeFormatEnum,
    QrLevelEnum
} from "../../typings/BarcodeGeneratorProps";
import BarcodeGenerator from "../BarcodeGenerator";
import { barcodeGeneratorTextDefaults } from "../texts/system-texts.defaults";
import { downloadCode } from "../utils/download-code";

const mockJsBarcode = JsBarcode as unknown as jest.Mock;

// Test utilities
function createMockWebImage(): WebImage {
    return { uri: "data:image/png;base64,test123" };
}

const createBarcodeProps = (
    overrides: Partial<BarcodeGeneratorContainerProps> = {}
): BarcodeGeneratorContainerProps => ({
    name: "barcodeGenerator1",
    class: "mx-barcode-generator",
    tabIndex: -1,
    codeFormat: "QRCode" as CodeFormatEnum,
    customCodeFormat: "CODE128" as CustomCodeFormatEnum,
    enableEan128: false,
    enableFlat: false,
    lastChar: "",
    enableMod43: false,
    allowDownload: false,
    texts: mockTexts(barcodeGeneratorTextDefaults),
    displayValue: false,
    showAsCard: false,
    codeWidth: 2,
    codeHeight: 200,
    codeMargin: 4,
    qrSize: 128,
    qrMargin: 2,
    dmGs1Mode: false,
    dmShape: "square",
    dmSize: 128,
    dmMargin: 2,
    qrTitle: dynamic.available(""),
    qrLevel: "L",
    qrOverlay: false,
    qrOverlaySrc: dynamic.available(createMockWebImage()),
    qrOverlayCenter: true,
    qrOverlayX: 0,
    qrOverlayY: 0,
    qrOverlayHeight: 24,
    qrOverlayWidth: 24,
    qrOverlayOpacity: new Big(1),
    qrOverlayExcavate: true,
    addonFormat: "None",
    addonValue: dynamic.unavailable(),
    addonSpacing: 20,
    buttonPosition: "bottom",
    codeValue: dynamic.available("test-barcode-value"),
    logLevel: "Info",
    showTitle: false,
    ...overrides
});

describe("BarcodeGenerator", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // ============= Core Rendering Tests =============
    describe("core rendering", () => {
        it("renders QR code when codeValue is available", () => {
            const props = createBarcodeProps({
                codeValue: dynamic.available("Hello World")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByTestId("qr-code")).toBeInTheDocument();
            expect(screen.getByTestId("qr-code")).toHaveAttribute("data-value", "Hello World");
            expect(screen.getByTestId("qr-code")).toHaveAttribute("data-size", "128");
        });

        it("shows fallback message when codeValue is loading", () => {
            const props = createBarcodeProps({
                codeValue: dynamic.loading("")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.queryByTestId("qr-code")).not.toBeInTheDocument();
            expect(screen.getByText("No barcode value provided")).toBeInTheDocument();
        });

        it("shows fallback message when codeValue is unavailable", () => {
            const props = createBarcodeProps({
                codeValue: dynamic.unavailable()
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.queryByTestId("qr-code")).not.toBeInTheDocument();
            expect(screen.getByText("No barcode value provided")).toBeInTheDocument();
        });

        it("applies correct CSS classes and tabIndex", () => {
            const props = createBarcodeProps({
                class: "custom-class",
                tabIndex: 2,
                codeValue: dynamic.available("test")
            });

            const { container } = render(<BarcodeGenerator {...props} />);
            const widget = container.firstChild as HTMLElement;

            expect(widget).toHaveClass("barcode-generator", "custom-class");
            expect(widget).toHaveAttribute("tabIndex", "2");
        });

        it("applies card styling when showAsCard is true", () => {
            const props = createBarcodeProps({
                showAsCard: true,
                codeValue: dynamic.available("test")
            });

            const { container } = render(<BarcodeGenerator {...props} />);
            const widget = container.firstChild as HTMLElement;

            expect(widget).toHaveClass("barcode-generator--as-card");
        });
    });

    // ============= Barcode Format Tests =============
    describe("barcode formats", () => {
        it("renders CODE128 barcode correctly", () => {
            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                codeValue: dynamic.available("123456789")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "123456789",
                expect.objectContaining({ format: "CODE128" })
            );
        });

        it("renders CODE39 barcode with uppercase letters and special characters", () => {
            const props = createBarcodeProps({
                codeFormat: "Custom" as CodeFormatEnum,
                customCodeFormat: "CODE39" as CustomCodeFormatEnum,
                codeValue: dynamic.available("ABC-123")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "ABC-123",
                expect.objectContaining({ format: "CODE39" })
            );
        });

        it("renders CODE93 barcode", () => {
            const props = createBarcodeProps({
                codeFormat: "Custom" as CodeFormatEnum,
                customCodeFormat: "CODE93" as CustomCodeFormatEnum,
                codeValue: dynamic.available("CODE93VALUE")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "CODE93VALUE",
                expect.objectContaining({ format: "CODE93" })
            );
        });

        it("renders EAN-13 barcode with 13 digits", () => {
            const props = createBarcodeProps({
                codeFormat: "Custom" as CodeFormatEnum,
                customCodeFormat: "EAN13" as CustomCodeFormatEnum,
                codeValue: dynamic.available("1234567890128")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "1234567890128",
                expect.objectContaining({ format: "EAN13" })
            );
        });

        it("renders EAN-8 barcode with 8 digits", () => {
            const props = createBarcodeProps({
                codeFormat: "Custom" as CodeFormatEnum,
                customCodeFormat: "EAN8" as CustomCodeFormatEnum,
                codeValue: dynamic.available("12345678")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "12345678",
                expect.objectContaining({ format: "EAN8" })
            );
        });

        it("renders UPC barcode with 12 digits", () => {
            const props = createBarcodeProps({
                codeFormat: "Custom" as CodeFormatEnum,
                customCodeFormat: "UPC" as CustomCodeFormatEnum,
                codeValue: dynamic.available("123456789012")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "123456789012",
                expect.objectContaining({ format: "UPC" })
            );
        });

        it("renders ITF-14 barcode with exactly 14 digits", () => {
            const props = createBarcodeProps({
                codeFormat: "Custom" as CodeFormatEnum,
                customCodeFormat: "ITF14" as CustomCodeFormatEnum,
                codeValue: dynamic.available("12345678901234")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "12345678901234",
                expect.objectContaining({ format: "ITF14" })
            );
        });

        it("renders MSI barcode with numeric digits", () => {
            const props = createBarcodeProps({
                codeFormat: "Custom" as CodeFormatEnum,
                customCodeFormat: "MSI" as CustomCodeFormatEnum,
                codeValue: dynamic.available("123456")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "123456",
                expect.objectContaining({ format: "MSI" })
            );
        });

        it("renders Pharmacode barcode with numeric digits", () => {
            const props = createBarcodeProps({
                codeFormat: "Custom" as CodeFormatEnum,
                customCodeFormat: "pharmacode" as CustomCodeFormatEnum,
                codeValue: dynamic.available("1234567")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "1234567",
                expect.objectContaining({ format: "pharmacode" })
            );
        });

        it("renders Codabar barcode", () => {
            const props = createBarcodeProps({
                codeFormat: "Custom" as CodeFormatEnum,
                customCodeFormat: "codabar" as CustomCodeFormatEnum,
                codeValue: dynamic.available("123-456")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "123-456",
                expect.objectContaining({ format: "codabar" })
            );
        });
    });

    // ============= QR Code Tests =============
    describe("QR code rendering", () => {
        it("renders QR code with custom size", () => {
            const props = createBarcodeProps({
                qrSize: 256,
                codeValue: dynamic.available("Custom Size QR")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByTestId("qr-code")).toHaveAttribute("data-size", "256");
        });

        it("renders QR code with custom margin", () => {
            const props = createBarcodeProps({
                qrMargin: 5,
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByTestId("qr-code")).toHaveAttribute("data-margin", "5");
        });

        it("renders QR code with all error correction levels", () => {
            const levels: QrLevelEnum[] = ["L", "M", "Q", "H"];

            levels.forEach(level => {
                const props = createBarcodeProps({
                    qrLevel: level,
                    codeValue: dynamic.available("test")
                });

                const { unmount } = render(<BarcodeGenerator {...props} />);

                expect(screen.getAllByTestId("qr-code")[0]).toHaveAttribute("data-level", level);
                unmount();
            });
        });

        it("renders QR code with title", () => {
            const props = createBarcodeProps({
                qrTitle: dynamic.available("QR Code Title"),
                showTitle: true,
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByText("QR Code Title")).toBeInTheDocument();
        });
    });

    // ============= QR Image Overlay Tests =============
    describe("QR image overlay functionality", () => {
        it("renders QR code with image overlay when qrOverlay is true", () => {
            const props = createBarcodeProps({
                qrOverlay: true,
                qrOverlaySrc: dynamic.available(createMockWebImage()),
                qrOverlayCenter: true,
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByTestId("qr-code")).toBeInTheDocument();
        });

        it("renders QR code with centered image overlay", () => {
            const props = createBarcodeProps({
                qrOverlay: true,
                qrOverlaySrc: dynamic.available(createMockWebImage()),
                qrOverlayCenter: true,
                qrOverlayX: 10,
                qrOverlayY: 20,
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByTestId("qr-code")).toBeInTheDocument();
        });

        it("renders QR code with positioned image overlay", () => {
            const props = createBarcodeProps({
                qrOverlay: true,
                qrOverlaySrc: dynamic.available(createMockWebImage()),
                qrOverlayCenter: false,
                qrOverlayX: 10,
                qrOverlayY: 20,
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByTestId("qr-code")).toBeInTheDocument();
        });

        it("renders QR code with image overlay custom dimensions", () => {
            const props = createBarcodeProps({
                qrOverlay: true,
                qrOverlaySrc: dynamic.available(createMockWebImage()),
                qrOverlayWidth: 50,
                qrOverlayHeight: 50,
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByTestId("qr-code")).toBeInTheDocument();
        });

        it("renders QR code with image overlay opacity", () => {
            const props = createBarcodeProps({
                qrOverlay: true,
                qrOverlaySrc: dynamic.available(createMockWebImage()),
                qrOverlayOpacity: Big(0.75),
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByTestId("qr-code")).toBeInTheDocument();
        });

        it("renders QR code with image excavation enabled", () => {
            const props = createBarcodeProps({
                qrOverlay: true,
                qrOverlaySrc: dynamic.available(createMockWebImage()),
                qrOverlayExcavate: true,
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByTestId("qr-code")).toBeInTheDocument();
        });

        it("does not render image overlay when qrOverlaySrc is unavailable", () => {
            const props = createBarcodeProps({
                qrOverlay: true,
                qrOverlaySrc: dynamic.unavailable(),
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            // QR code should render but without image
            expect(screen.getByTestId("qr-code")).toHaveAttribute("data-image", "false");
        });
    });

    // ============= Download Button Tests =============
    describe("download button functionality", () => {
        it("does not render download button when allowDownload is false", () => {
            const props = createBarcodeProps({
                allowDownload: false,
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.queryByRole("button")).not.toBeInTheDocument();
        });

        it("renders download button with custom caption", () => {
            const props = createBarcodeProps({
                allowDownload: true,
                texts: mockTexts(barcodeGeneratorTextDefaults, { downloadButtonCaption: "Export Code" }),
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByText("Export Code")).toBeInTheDocument();
        });

        it("renders download button with correct aria-label for QR code", () => {
            const props = createBarcodeProps({
                allowDownload: true,
                texts: mockTexts(barcodeGeneratorTextDefaults, { downloadButtonAriaLabel: "Download QR code" }),
                codeFormat: "QRCode" as CodeFormatEnum,
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByRole("button")).toHaveAttribute("aria-label", "Download QR code");
        });

        it("renders download button at top position", () => {
            const props = createBarcodeProps({
                allowDownload: true,
                buttonPosition: "top" as const,
                codeValue: dynamic.available("test")
            });

            const { container } = render(<BarcodeGenerator {...props} />);

            const renderer = container.querySelector(".qrcode-renderer");
            expect(renderer).toBeInTheDocument();
            // Get all children
            const children = Array.from((renderer as HTMLElement).children);
            // Download button should be first child
            const firstChild = children[0] as HTMLElement;
            expect(firstChild).toHaveClass("barcode-generator-download-button");
        });

        it("renders download button at bottom position", () => {
            const props = createBarcodeProps({
                allowDownload: true,
                buttonPosition: "bottom" as const,
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            const button = screen.getByRole("button");
            expect(button).toBeInTheDocument();
        });

        it("calls downloadCode when download button is clicked", () => {
            const mockDownloadCode = downloadCode as jest.Mock;

            const props = createBarcodeProps({
                allowDownload: true,
                codeFormat: "QRCode" as CodeFormatEnum,
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            const button = screen.getByRole("button");
            fireEvent.click(button);

            expect(mockDownloadCode).toHaveBeenCalled();
        });

        it("renders download button with icon and caption", () => {
            const props = createBarcodeProps({
                allowDownload: true,
                texts: mockTexts(barcodeGeneratorTextDefaults, { downloadButtonCaption: "Save" }),
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            const button = screen.getByRole("button");
            expect(button).toHaveTextContent("Save");
        });
    });

    // ============= Barcode Display Options Tests =============
    describe("barcode display options", () => {
        it("passes displayValue option to JsBarcode correctly", () => {
            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                displayValue: true,
                codeValue: dynamic.available("DISPLAY123")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "DISPLAY123",
                expect.objectContaining({ displayValue: true })
            );
        });

        it("does not display value when displayValue is false", () => {
            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                displayValue: false,
                codeValue: dynamic.available("NODISPLAY")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "NODISPLAY",
                expect.objectContaining({ displayValue: false })
            );
        });

        it("applies custom width to barcode", () => {
            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                codeWidth: 3,
                codeValue: dynamic.available("WIDTH_TEST")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "WIDTH_TEST",
                expect.objectContaining({ width: 3 })
            );
        });

        it("applies custom height to barcode", () => {
            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                codeHeight: 300,
                codeValue: dynamic.available("HEIGHT_TEST")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "HEIGHT_TEST",
                expect.objectContaining({ height: 300 })
            );
        });

        it("applies custom margin to barcode", () => {
            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                codeMargin: 8,
                codeValue: dynamic.available("MARGIN_TEST")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "MARGIN_TEST",
                expect.objectContaining({ margin: 8 })
            );
        });
    });

    // ============= Advanced Barcode Options Tests =============
    describe("advanced barcode options", () => {
        it("applies EAN-128 encoding when enabled", () => {
            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                enableEan128: true,
                codeValue: dynamic.available("EAN128TEST")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "EAN128TEST",
                expect.objectContaining({ ean128: true })
            );
        });

        it("applies flat mode when enabled", () => {
            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                enableFlat: true,
                codeValue: dynamic.available("FLATTEST")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "FLATTEST",
                expect.objectContaining({ flat: true })
            );
        });

        it("applies MOD43 checksum when enabled", () => {
            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                enableMod43: true,
                codeValue: dynamic.available("MOD43TEST")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "MOD43TEST",
                expect.objectContaining({ mod43: true })
            );
        });

        it("applies custom last character", () => {
            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                lastChar: "X",
                codeValue: dynamic.available("LASTCHARTEST")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "LASTCHARTEST",
                expect.objectContaining({ lastChar: "X" })
            );
        });
    });

    // ============= EAN Addon Tests =============
    describe("EAN addon functionality", () => {
        it("supports EAN-5 addon format", () => {
            const mockBarcodeInstance = {
                EAN13: jest.fn().mockReturnThis(),
                blank: jest.fn().mockReturnThis(),
                EAN5: jest.fn().mockReturnThis(),
                render: jest.fn()
            };

            mockJsBarcode.mockReturnValue(mockBarcodeInstance);

            const props = createBarcodeProps({
                codeFormat: "Custom" as CodeFormatEnum,
                customCodeFormat: "EAN13" as CustomCodeFormatEnum,
                addonValue: dynamic.available("12345"),
                addonFormat: "EAN5",
                addonSpacing: 25,
                codeValue: dynamic.available("1234567890128")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalled();
            expect(mockBarcodeInstance.EAN13).toHaveBeenCalledWith("1234567890128", expect.any(Object));
            expect(mockBarcodeInstance.blank).toHaveBeenCalledWith(25);
            expect(mockBarcodeInstance.EAN5).toHaveBeenCalledWith("12345", expect.any(Object));
            expect(mockBarcodeInstance.render).toHaveBeenCalled();
        });

        it("supports EAN-2 addon format", () => {
            const mockBarcodeInstance = {
                EAN13: jest.fn().mockReturnThis(),
                blank: jest.fn().mockReturnThis(),
                EAN2: jest.fn().mockReturnThis(),
                render: jest.fn()
            };

            mockJsBarcode.mockReturnValue(mockBarcodeInstance);

            const props = createBarcodeProps({
                codeFormat: "Custom" as CodeFormatEnum,
                customCodeFormat: "EAN13" as CustomCodeFormatEnum,
                addonValue: dynamic.available("12"),
                addonFormat: "EAN2",
                codeValue: dynamic.available("1234567890128")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalled();
            expect(mockBarcodeInstance.EAN13).toHaveBeenCalled();
            expect(mockBarcodeInstance.EAN2).toHaveBeenCalledWith("12", expect.any(Object));
        });

        it("does not apply addon when addonFormat is None", () => {
            const props = createBarcodeProps({
                codeFormat: "Custom" as CodeFormatEnum,
                customCodeFormat: "EAN13" as CustomCodeFormatEnum,
                addonValue: dynamic.available("12345"),
                addonFormat: "None",
                codeValue: dynamic.available("1234567890128")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(expect.any(Object), "1234567890128", expect.any(Object));
        });

        it("applies custom addon spacing", () => {
            const mockBarcodeInstance = {
                EAN13: jest.fn().mockReturnThis(),
                blank: jest.fn().mockReturnThis(),
                EAN5: jest.fn().mockReturnThis(),
                render: jest.fn()
            };

            mockJsBarcode.mockReturnValue(mockBarcodeInstance);

            const props = createBarcodeProps({
                codeFormat: "Custom" as CodeFormatEnum,
                customCodeFormat: "EAN13" as CustomCodeFormatEnum,
                addonValue: dynamic.available("12345"),
                addonFormat: "EAN5",
                addonSpacing: 40,
                codeValue: dynamic.available("1234567890128")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockBarcodeInstance.blank).toHaveBeenCalledWith(40);
        });
    });

    // ============= Error Handling Tests =============
    describe("error handling", () => {
        it("renders error message when JsBarcode throws", () => {
            mockJsBarcode.mockImplementation(() => {
                throw new Error("Invalid barcode value");
            });

            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                codeValue: dynamic.available("INVALID")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByText(/Unable to generate barcode/)).toBeInTheDocument();
            expect(screen.getByRole("alert")).toBeInTheDocument();
        });

        it("renders alert role for error message", () => {
            mockJsBarcode.mockImplementation(() => {
                throw new Error("Format error");
            });

            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                codeValue: dynamic.available("TEST")
            });

            render(<BarcodeGenerator {...props} />);

            const alert = screen.getByRole("alert");
            expect(alert).toBeInTheDocument();
            expect(alert).toHaveClass("alert-danger");
        });

        it("clears error when valid barcode value is provided after error", () => {
            mockJsBarcode.mockImplementation(() => {
                throw new Error("Initial error");
            });

            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                codeValue: dynamic.available("BAD")
            });

            const { unmount } = render(<BarcodeGenerator {...props} />);

            expect(screen.getByText(/Unable to generate barcode/)).toBeInTheDocument();

            // Clean up first render to avoid duplicate DOM
            unmount();

            // Mock now succeeds
            mockJsBarcode.mockReset();

            const goodProps = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                codeValue: dynamic.available("GOOD")
            });

            render(<BarcodeGenerator {...goodProps} />);

            expect(screen.queryByText(/Unable to generate barcode/)).not.toBeInTheDocument();
        });
    });

    // ============= Accessibility Tests =============
    describe("accessibility", () => {
        it("renders QR code title as semantic element when provided", () => {
            const props = createBarcodeProps({
                qrTitle: dynamic.available("Invoice QR Code"),
                showTitle: true,
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            const title = screen.getByText("Invoice QR Code");
            expect(title).toBeInTheDocument();
            expect(title.tagName).toBe("H3");
        });

        it("does not render title when showTitle is false", () => {
            const props = createBarcodeProps({
                qrTitle: dynamic.available("title"),
                showTitle: false,
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.queryByRole("heading")).not.toBeInTheDocument();
        });

        it("download button has proper semantics", () => {
            const props = createBarcodeProps({
                allowDownload: true,
                texts: mockTexts(barcodeGeneratorTextDefaults, {
                    downloadButtonCaption: "Download Barcode",
                    downloadButtonAriaLabel: "Download current barcode as PNG"
                }),
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            const button = screen.getByRole("button");
            expect(button).toHaveAttribute("aria-label", "Download current barcode as PNG");
            expect(button).toHaveTextContent("Download Barcode");
        });

        it("download button is keyboard accessible", async () => {
            const mockDownloadCode = downloadCode as jest.Mock;

            const props = createBarcodeProps({
                allowDownload: true,
                codeValue: dynamic.available("test")
            });

            render(<BarcodeGenerator {...props} />);

            const button = screen.getByRole("button");
            const user = userEvent.setup();

            await user.click(button);

            expect(mockDownloadCode).toHaveBeenCalled();
        });

        it("error messages have alert role for screen readers", () => {
            mockJsBarcode.mockImplementation(() => {
                throw new Error("Test error");
            });

            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                codeValue: dynamic.available("TEST")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByRole("alert")).toBeInTheDocument();
        });

        it("barcode widget container is focusable when tabIndex is set", () => {
            const props = createBarcodeProps({
                tabIndex: 0,
                codeValue: dynamic.available("test")
            });

            const { container } = render(<BarcodeGenerator {...props} />);
            const widget = container.firstChild as HTMLElement;

            expect(widget).toHaveAttribute("tabIndex", "0");
        });
    });

    // ============= Integration Tests =============
    describe("integration scenarios", () => {
        it("renders QR code with download, title, and image overlay", () => {
            const props = createBarcodeProps({
                allowDownload: true,
                qrTitle: dynamic.available("Secure QR"),
                showTitle: true,
                qrOverlay: true,
                qrOverlaySrc: dynamic.available(createMockWebImage()),
                texts: mockTexts(barcodeGeneratorTextDefaults, { downloadButtonCaption: "Save QR" }),
                codeValue: dynamic.available("secure-data")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByText("Secure QR")).toBeInTheDocument();
            expect(screen.getByText("Save QR")).toBeInTheDocument();
            expect(screen.getByTestId("qr-code")).toBeInTheDocument();
        });

        it("renders barcode with all advanced options enabled", () => {
            const mockBarcodeInstance = {
                render: jest.fn()
            };
            mockJsBarcode.mockReturnValue(mockBarcodeInstance);

            const props = createBarcodeProps({
                codeFormat: "CODE128" as CodeFormatEnum,
                displayValue: true,
                showAsCard: true,
                enableEan128: true,
                enableFlat: true,
                enableMod43: true,
                allowDownload: true,
                texts: mockTexts(barcodeGeneratorTextDefaults, { downloadButtonCaption: "Export" }),
                codeWidth: 3,
                codeHeight: 250,
                codeMargin: 5,
                lastChar: "Z",
                codeValue: dynamic.available("FULL_TEST")
            });

            render(<BarcodeGenerator {...props} />);

            expect(mockJsBarcode).toHaveBeenCalledWith(
                expect.any(Object),
                "FULL_TEST",
                expect.objectContaining({
                    displayValue: true,
                    ean128: true,
                    flat: true,
                    mod43: true,
                    width: 3,
                    height: 250,
                    margin: 5,
                    lastChar: "Z"
                })
            );
            expect(screen.getByText("Export")).toBeInTheDocument();
        });
    });

    describe("Data Matrix", () => {
        beforeEach(() => {
            jest.clearAllMocks();
        });

        it("renders a plain Data Matrix using the datamatrix encoder", () => {
            const props = createBarcodeProps({
                codeFormat: "DataMatrix" as CodeFormatEnum,
                codeValue: dynamic.available("ABC-12345")
            });

            render(<BarcodeGenerator {...props} />);

            expect(bwip.datamatrix).toHaveBeenCalledWith(
                expect.objectContaining({ bcid: "datamatrix", text: "ABC-12345" }),
                expect.anything()
            );
            expect(bwip.gs1datamatrix).not.toHaveBeenCalled();
        });

        it("uses the gs1datamatrix encoder in GS1 mode", () => {
            const props = createBarcodeProps({
                codeFormat: "DataMatrix" as CodeFormatEnum,
                dmGs1Mode: true,
                codeValue: dynamic.available("(01)09501101020917(17)261231(10)ABC123")
            });

            render(<BarcodeGenerator {...props} />);

            expect(bwip.gs1datamatrix).toHaveBeenCalledWith(
                expect.objectContaining({ bcid: "gs1datamatrix", parse: true }),
                expect.anything()
            );
            expect(bwip.datamatrix).not.toHaveBeenCalled();
        });

        it("uses the rectangular encoder for the rectangle shape", () => {
            const props = createBarcodeProps({
                codeFormat: "DataMatrix" as CodeFormatEnum,
                dmShape: "rectangle",
                codeValue: dynamic.available("RECT")
            });

            render(<BarcodeGenerator {...props} />);

            expect(bwip.datamatrixrectangular).toHaveBeenCalled();
        });

        it("shows the error alert when GS1 syntax is malformed and log level is not None", () => {
            const props = createBarcodeProps({
                codeFormat: "DataMatrix" as CodeFormatEnum,
                dmGs1Mode: true,
                logLevel: "Debug",
                codeValue: dynamic.available("not-a-valid-ai")
            });

            render(<BarcodeGenerator {...props} />);

            expect(screen.getByText(/Unable to generate Data Matrix/)).toBeInTheDocument();
            expect(bwip.gs1datamatrix).not.toHaveBeenCalled();
        });
    });

    // ============= System Texts Tests =============
    describe("system texts", () => {
        const dutchTexts = mockTexts(barcodeGeneratorTextDefaults, {
            emptyMessage: "Geen barcodewaarde opgegeven",
            downloadButtonCaption: "Downloaden",
            downloadButtonAriaLabel: "Sla code op als bestand",
            barcodeErrorTitle: "Kan de barcode niet genereren.",
            barcodeErrorMessage: "Controleer de barcodewaarde.",
            dataMatrixErrorTitle: "Kan de Data Matrix niet genereren.",
            dataMatrixErrorMessage: "Controleer de waarde."
        });

        it("shows the empty message when there is no value", () => {
            render(
                <BarcodeGenerator {...createBarcodeProps({ codeValue: dynamic.available(""), texts: dutchTexts })} />
            );

            expect(screen.getByText("Geen barcodewaarde opgegeven")).toBeInTheDocument();
        });

        it.each(["QRCode", "CODE128", "DataMatrix"] as CodeFormatEnum[])(
            "labels the download button of a %s code",
            codeFormat => {
                render(
                    <BarcodeGenerator {...createBarcodeProps({ codeFormat, allowDownload: true, texts: dutchTexts })} />
                );

                const button = screen.getByRole("button", { name: "Sla code op als bestand" });
                expect(button).toHaveTextContent("Downloaden");
            }
        );

        it("shows the barcode error message when the barcode can't be rendered", () => {
            mockJsBarcode.mockImplementation(() => {
                throw new Error("Invalid barcode");
            });
            const props = createBarcodeProps({ codeFormat: "CODE128" as CodeFormatEnum, texts: dutchTexts });

            render(<BarcodeGenerator {...props} />);

            const alert = screen.getByRole("alert");
            expect(alert).toHaveTextContent("Kan de barcode niet genereren. Controleer de barcodewaarde.");
            expect(alert.querySelector("strong")).toHaveTextContent(/^Kan de barcode niet genereren\.$/);
        });

        it("shows the Data Matrix error message when the value is not valid", () => {
            const props = createBarcodeProps({
                codeFormat: "DataMatrix" as CodeFormatEnum,
                dmGs1Mode: true,
                codeValue: dynamic.available("not-a-valid-ai"),
                texts: dutchTexts
            });

            render(<BarcodeGenerator {...props} />);

            const alert = screen.getByRole("alert");
            expect(alert).toHaveTextContent("Kan de Data Matrix niet genereren. Controleer de waarde.");
            expect(alert.querySelector("strong")).toHaveTextContent(/^Kan de Data Matrix niet genereren\.$/);
        });

        it("shows the texts of the new language after a re-render", () => {
            const props = createBarcodeProps({ allowDownload: true });
            const { rerender } = render(<BarcodeGenerator {...props} />);
            expect(screen.getByRole("button", { name: "Download code as file" })).toHaveTextContent("Download");

            rerender(<BarcodeGenerator {...props} texts={dutchTexts} />);

            expect(screen.getByRole("button", { name: "Sla code op als bestand" })).toHaveTextContent("Downloaden");
        });
    });
});
