import { mergeAttributes } from "@tiptap/core";
import { Paragraph, ParagraphOptions } from "@tiptap/extension-paragraph";
import { Fragment } from "@tiptap/pm/model";
import { ParagraphElementEnum } from "../../typings/RichTextProps";

export interface ParagraphElementOptions extends ParagraphOptions {
    element: ParagraphElementEnum;
}

const BLOCK_SELECTOR =
    "address,article,aside,blockquote,details,div,dl,fieldset,figure,footer,form,h1,h2,h3,h4,h5,h6,header,hr,iframe,li,main,nav,ol,p,pre,section,table,ul,video";

/** A `<div>` that only holds inline content is a line of text; any other `<div>` is a wrapper. */
function isTextDiv(element: HTMLElement): boolean {
    const hasContent = /[^ \t\r\n]/.test(element.textContent ?? "") || element.querySelector("br,img") !== null;
    return hasContent && element.querySelector(BLOCK_SELECTOR) === null;
}

function isBlankLineDiv(element: HTMLElement): boolean {
    return element.childNodes.length === 1 && element.firstChild?.nodeName === "BR";
}

export const ParagraphElement = Paragraph.extend<ParagraphElementOptions>({
    addOptions() {
        return {
            HTMLAttributes: {},
            ...this.parent?.(),
            element: "p"
        };
    },

    parseHTML() {
        const textDiv = {
            tag: "div",
            // Below the default of 50, so embeds and videos claim their own `<div>` first.
            priority: 40,
            getAttrs: (element: HTMLElement) => (isTextDiv(element) ? null : false)
        };
        const blankLineDiv = {
            tag: "div",
            priority: 41,
            getAttrs: (element: HTMLElement) => (isBlankLineDiv(element) ? null : false),
            getContent: () => Fragment.empty
        };

        // `<div>` is read in both modes, so content saved as `<div>` keeps its alignment, indent
        // and direction in an editor that saves `<p>`.
        return [{ tag: "p" }, ...(this.options.element === "div" ? [blankLineDiv] : []), textDiv];
    },

    renderHTML({ node, HTMLAttributes }) {
        const attributes = mergeAttributes(this.options.HTMLAttributes, HTMLAttributes);
        if (this.options.element === "p") {
            return ["p", attributes, 0];
        }
        // An empty `<div>` has no height, so a blank line would disappear outside the editor.
        return node.childCount === 0 ? ["div", attributes, ["br"]] : ["div", attributes, 0];
    },

    addNodeView() {
        if (this.options.element === "p") {
            return null;
        }
        // Only the saved HTML uses `<div>`. The editor keeps `<p>`, for its styling and for
        // screen readers.
        return ({ HTMLAttributes }) => {
            const dom = document.createElement("p");
            const attributes = mergeAttributes(this.options.HTMLAttributes, HTMLAttributes);
            Object.entries(attributes).forEach(([name, value]) => {
                if (value != null) {
                    dom.setAttribute(name, String(value));
                }
            });
            return { dom, contentDOM: dom };
        };
    }
});
