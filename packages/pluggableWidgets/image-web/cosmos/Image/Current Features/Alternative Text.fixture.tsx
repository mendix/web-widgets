import { Demo } from "../../Demo";

export default {
    "With alternative text": () => (
        <Demo
            alt="A drawing of two mountains and a sun"
            onClickType="action"
            hint="The Alternative text becomes the alt attribute of the picture, which is what a screen reader reads."
        />
    ),
    "Without alternative text": () => (
        <Demo
            alt={null}
            onClickType="action"
            hint="Without an Alternative text, the picture has no alt attribute, so a screen reader has nothing to read."
        />
    ),
    "Clickable picture": () => (
        <Demo
            alt="Enlarge the drawing of two mountains"
            onClickType="enlarge"
            hint="A picture that can be clicked gets the role button and a tab stop, and the Alternative text is its alt attribute."
        />
    ),
    Icon: () => (
        <Demo
            source="icon"
            icon="glyph"
            alt="Favorite"
            props={{ iconSize: 48 }}
            hint="An icon has no alt attribute. The Alternative text becomes its label for screen readers."
        />
    )
};
