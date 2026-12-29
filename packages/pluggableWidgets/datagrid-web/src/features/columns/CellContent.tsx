import { ObjectItem } from "mendix";
import { observer } from "mobx-react-lite";
import { ComponentPropsWithoutRef, KeyboardEvent, ReactElement, ReactNode } from "react";
import { GridColumn } from "./GridColumn";

export const CellContent = observer(function CellContent({
    column,
    item
}: {
    column: GridColumn;
    item: ObjectItem;
}): ReactElement {
    switch (column.showContentAs) {
        case "attribute":
        case "dynamicText":
            return (
                <span className="td-text" title={column.tooltip(item)}>
                    {column.displayValue(item)}
                </span>
            );
        case "customContent":
            return (
                <CustomContent allowEventPropagation={column.allowEventPropagation}>
                    {column.content(item)}
                </CustomContent>
            );
        default:
            throw new Error(`Unknown content type: ${column.showContentAs}`);
    }
});

const stopPropagation = (event: { stopPropagation(): void }): void => {
    event.stopPropagation();
};

const onKeyDown = (event: KeyboardEvent): void => {
    if (event.code === "Tab") {
        return;
    }

    event.stopPropagation();
};

function CustomContent({
    children,
    allowEventPropagation
}: {
    children: ReactNode;
    allowEventPropagation: boolean;
}): ReactElement {
    const wrapperProps: ComponentPropsWithoutRef<"div"> = allowEventPropagation
        ? {}
        : {
              onClick: stopPropagation,
              onKeyUp: stopPropagation,
              onKeyDown
          };

    return (
        <div className="td-custom-content" {...wrapperProps}>
            {children}
        </div>
    );
}
