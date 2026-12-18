import { Demo } from "../../Demo";
import type { BasicSpec } from "../../usePopupMenu";

const styles: BasicSpec[] = [
    { caption: "Default", style: "defaultStyle" },
    { caption: "Inverse", style: "inverseStyle" },
    { caption: "Primary", style: "primaryStyle" },
    { caption: "Info", style: "infoStyle" },
    { caption: "Success", style: "successStyle" },
    { caption: "Warning", style: "warningStyle" },
    { caption: "Danger", style: "dangerStyle" }
];

export default {
    Styles: () => (
        <Demo
            options={{ basic: styles }}
            hint="Each button gets a style class, for example popupmenu-basic-item-danger. The theme decides how a style looks."
        />
    ),
    Dividers: () => (
        <Demo
            options={{
                basic: [
                    { caption: "Open" },
                    { caption: "Open in a new tab" },
                    { type: "divider" },
                    { caption: "Rename" },
                    { caption: "Move" },
                    { type: "divider" },
                    { caption: "Delete", style: "dangerStyle" }
                ]
            }}
            hint="A divider is a thin line between groups of buttons. It has no caption and no action, and it is skipped when you move through the menu with the keyboard."
        />
    ),
    "Hidden items": () => (
        <Demo
            options={{
                basic: [
                    { caption: "Visible item" },
                    { caption: "Hidden item (Visible is false)", visible: false },
                    { caption: "Another visible item", visible: true }
                ]
            }}
            hint="An item whose Visible expression is false is left out of the menu."
        />
    ),
    "Visible still loading": () => (
        <Demo
            options={{
                basic: [
                    { caption: "Always there" },
                    { caption: "Waiting for its Visible expression", visible: "loading" }
                ]
            }}
            hint="While the Visible expression of an item has no value yet, the item stays hidden."
        />
    ),
    "No visible items": () => (
        <Demo
            open={false}
            readout
            options={{ basic: [{ caption: "Hidden one", visible: false }, { type: "divider" }] }}
            hint="A menu without a visible button stays closed. Click the button: nothing opens, and the button does not announce a menu."
        />
    )
};
