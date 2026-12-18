import { Demo } from "../../Demo";

export default {
    "Default stars": () => <Demo value={3} />,
    "Glyph icons, hearts": () => <Demo value={3} icon="hearts" emptyIcon="hearts" />,
    "Glyph icons, thumbs": () => <Demo value={3} icon="thumbs" emptyIcon="thumbs" />,
    Images: () => <Demo value={3} icon="images" emptyIcon="images" />,
    "Selected glyph, empty default": () => <Demo value={3} icon="hearts" emptyIcon="default" />
};
