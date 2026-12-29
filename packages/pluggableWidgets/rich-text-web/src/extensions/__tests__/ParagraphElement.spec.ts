import { Editor } from "@tiptap/core";
import { TaskItem } from "@tiptap/extension-task-item";
import { TaskList } from "@tiptap/extension-task-list";
import { StarterKit } from "@tiptap/starter-kit";
import { ParagraphElementEnum } from "../../../typings/RichTextProps";
import { GenericEmbed } from "../GenericEmbed";
import { Indent } from "../Indent";
import { ParagraphElement } from "../ParagraphElement";
import { TextAlign } from "../TextAlignClass";
import { TextDirection } from "../TextDirection";

describe("ParagraphElement", () => {
    let editor: Editor;

    function load(element: ParagraphElementEnum, content: string): Editor {
        editor = new Editor({
            element: document.createElement("div"),
            extensions: [
                StarterKit.configure({ paragraph: false, trailingNode: false }),
                ParagraphElement.configure({ element }),
                TaskList,
                TaskItem.configure({ nested: true }),
                GenericEmbed,
                // No default alignment, so the expected HTML only shows what the content sets.
                TextAlign.configure({ types: ["paragraph"], defaultAlignment: "" }),
                Indent.configure({ types: ["paragraph"], attributeTypes: ["paragraph"] }),
                TextDirection.configure({ types: ["paragraph"] })
            ],
            enableCoreExtensions: { textDirection: false },
            content
        });
        return editor;
    }

    afterEach(() => editor.destroy());

    describe("saving as div", () => {
        it.each([
            ["paragraphs", "<p>a</p><p>b</p>", "<div>a</div><div>b</div>"],
            ["blank lines", "<p>a</p><p></p><p>b</p>", "<div>a</div><div><br></div><div>b</div>"],
            ["paragraphs in lists", "<ul><li><p>a</p></li></ul>", "<ul><li><div>a</div></li></ul>"],
            ["paragraphs in quotes", "<blockquote><p>a</p></blockquote>", "<blockquote><div>a</div></blockquote>"],
            ["line breaks", "<p>a<br>b</p>", "<div>a<br>b</div>"],
            ["headings", "<h1>a</h1>", "<h1>a</h1>"]
        ])("converts %s", (_, stored, expected) => {
            expect(load("div", stored).getHTML()).toBe(expected);
        });

        it("shows paragraphs as p in the editor, with their formatting", () => {
            const dom = load("div", '<div style="text-align: center">a</div>').view.dom;

            expect(dom.querySelector("div")).toBeNull();
            expect(dom.querySelector("p")).toHaveProperty("style.textAlign", "center");
        });

        it("updates the shown paragraph when its formatting changes", () => {
            load("div", "<div>a</div>").chain().setTextSelection(1).setTextAlign("right").run();

            expect(editor.view.dom.querySelector("p")).toHaveProperty("style.textAlign", "right");
            expect(editor.getHTML()).toBe('<div style="text-align: right;">a</div>');
        });
    });

    it.each([
        ["text", "<div>a</div><div>b</div>"],
        ["blank lines", "<div>a</div><div><br></div><div><br></div><div>b</div>"],
        ["alignment", '<div style="text-align: center;">a</div>'],
        ["indent", '<div style="margin-left: 4em;">a</div>'],
        ["direction", '<div dir="rtl">a</div>'],
        ["nested lists", "<ul><li><div>a</div><ul><li><div>b</div></li></ul></li></ul>"]
    ])("reloads saved div content with %s unchanged", (_, saved) => {
        expect(load("div", saved).getHTML()).toBe(saved);
    });

    it("reloads a saved task list unchanged", () => {
        const saved = load(
            "div",
            '<ul data-type="taskList"><li data-type="taskItem" data-checked="true"><p>a</p></li></ul>'
        ).getHTML();
        editor.destroy();

        expect(load("div", saved).getHTML()).toBe(saved);
        expect(editor.getJSON().content?.[0].content).toMatchObject([
            { type: "taskItem", attrs: { checked: true }, content: [{ type: "paragraph" }] }
        ]);
    });

    it("does not turn wrapper divs into extra paragraphs", () => {
        expect(load("div", "<div><div>a</div><h1>b</h1><div></div></div>").getHTML()).toBe("<div>a</div><h1>b</h1>");
    });

    it("leaves embeds to the embed extension", () => {
        load("div", '<div data-generic-embed=""><iframe src="https://www.youtube.com/embed/x"></iframe></div>');

        expect(editor.getJSON().content).toMatchObject([{ type: "genericEmbed" }]);
    });

    describe("saving as p", () => {
        it("keeps paragraphs as p", () => {
            expect(load("p", "<p>a</p><p></p><p>b</p>").getHTML()).toBe("<p>a</p><p></p><p>b</p>");
        });

        it("keeps the formatting of content saved as div", () => {
            expect(load("p", '<div style="text-align: center">a</div><div dir="rtl">b</div>').getHTML()).toBe(
                '<p style="text-align: center;">a</p><p dir="rtl">b</p>'
            );
        });
    });
});
