import { SelectionType } from "@mendix/widget-plugin-grid/selection";

type ListItemRole = "option" | "listitem";

type ListItemAriaProps = {
    role: ListItemRole;
    "aria-selected": boolean | undefined;
    "aria-label": string | undefined;
};

export function getAriaProps(selectionType: SelectionType, isSelected: boolean, label?: string): ListItemAriaProps {
    if (selectionType === "Single" || selectionType === "Multi") {
        return {
            role: "option",
            "aria-selected": isSelected,
            "aria-label": label
        };
    }

    return {
        role: "listitem",
        "aria-selected": undefined,
        "aria-label": label
    };
}
