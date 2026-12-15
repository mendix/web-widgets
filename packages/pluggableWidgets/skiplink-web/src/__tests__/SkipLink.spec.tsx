import "@testing-library/jest-dom";
import { render } from "@testing-library/react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { SkipLinkContainerProps } from "../../typings/SkipLinkProps";
import { SkipLink } from "../SkipLink";
import { skipLinkTextDefaults } from "../texts/system-texts.defaults";

describe("SkipLink", () => {
    let defaultProps: SkipLinkContainerProps;
    let rootElement: HTMLElement;

    beforeEach(() => {
        // Set up the DOM structure that SkipLink expects
        document.body.innerHTML = "";
        rootElement = document.createElement("div");
        rootElement.id = "root";
        document.body.appendChild(rootElement);

        defaultProps = {
            name: "SkipLink1",
            class: "mx-skiplink",
            style: {},
            texts: mockTexts(skipLinkTextDefaults),
            mainContentId: "main-content"
        };
    });

    afterEach(() => {
        document.body.innerHTML = "";
    });

    it("renders skiplink widget and adds skip link to DOM", () => {
        render(<SkipLink {...defaultProps} />);

        // Check that the skip link was added to the root element
        const skipLink = rootElement.querySelector(".widget-skip-link") as HTMLAnchorElement;
        expect(skipLink).toBeInTheDocument();
        expect(skipLink.textContent).toBe("Skip to main content");
        expect(skipLink.href).toBe(`${window.location.origin}/#main-content`);
        expect(skipLink.tabIndex).toBe(0);

        // Snapshot the actual root element that contains the skip link
        expect(rootElement).toMatchSnapshot();
    });

    it("renders the link text from the system texts", () => {
        const texts = mockTexts(skipLinkTextDefaults, { linkText: "Ga naar de hoofdinhoud" });
        render(<SkipLink {...defaultProps} texts={texts} />);

        const skipLink = rootElement.querySelector(".widget-skip-link") as HTMLAnchorElement;
        expect(skipLink).toBeInTheDocument();
        expect(skipLink.textContent).toBe("Ga naar de hoofdinhoud");

        expect(rootElement).toMatchSnapshot();
    });

    it("renders the link text of the new language after a re-render", () => {
        const { rerender } = render(<SkipLink {...defaultProps} />);
        expect(rootElement.querySelector(".widget-skip-link")).toHaveTextContent("Skip to main content");

        rerender(<SkipLink {...defaultProps} texts={mockTexts(skipLinkTextDefaults, { linkText: "Naar inhoud" })} />);

        expect(rootElement.querySelector(".widget-skip-link")).toHaveTextContent("Naar inhoud");
    });

    it("renders with custom main content id", () => {
        render(<SkipLink {...defaultProps} mainContentId="content-area" />);

        const skipLink = rootElement.querySelector(".widget-skip-link") as HTMLAnchorElement;
        expect(skipLink).toBeInTheDocument();
        expect(skipLink.href).toBe(`${window.location.origin}/#content-area`);

        expect(rootElement).toMatchSnapshot();
    });

    it("renders with empty main content id", () => {
        render(<SkipLink {...defaultProps} mainContentId="" />);

        const skipLink = rootElement.querySelector(".widget-skip-link") as HTMLAnchorElement;
        expect(skipLink).toBeInTheDocument();
        expect(skipLink.href).toBe(`${window.location.origin}/#`);

        expect(rootElement).toMatchSnapshot();
    });

    it("cleans up skip link when component unmounts", () => {
        const { unmount } = render(<SkipLink {...defaultProps} />);

        // Verify skip link is present
        expect(rootElement.querySelector(".widget-skip-link")).toBeInTheDocument();

        // Unmount and verify cleanup
        unmount();
        expect(rootElement.querySelector(".widget-skip-link")).not.toBeInTheDocument();
    });
});
