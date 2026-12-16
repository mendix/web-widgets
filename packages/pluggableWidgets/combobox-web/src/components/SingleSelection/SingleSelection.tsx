import classNames from "classnames";
import { ReactElement } from "react";
import { getValidationErrorId } from "@mendix/widget-plugin-component-kit/Alert";
import { ClearButton } from "../../assets/icons";
import { useComboboxBehavior } from "../../hooks/useComboboxBehavior";
import { useComboboxPopover } from "../../hooks/useComboboxPopover";
import { ComboboxWrapper } from "../ComboboxWrapper";
import { InputPlaceholder } from "../Placeholder";
import { SelectionProps } from "../SelectionProps";
import { SingleSelectionMenu } from "./SingleSelectionMenu";

export function SingleSelection({ snapshot, keepMenuOpen, className }: SelectionProps): ReactElement {
    const behavior = useComboboxBehavior(snapshot);
    const popover = useComboboxPopover(snapshot, { alwaysOpen: keepMenuOpen });
    const isOpen = snapshot.isOpen || keepMenuOpen === true;
    const customContentEverywhere = snapshot.hints.customContent === "everywhere";

    return (
        <div className={classNames("widget-combobox", className)} {...behavior.getRootProps()}>
            <ComboboxWrapper
                ref={popover.setReference}
                isOpen={isOpen}
                readOnly={snapshot.readOnly}
                readOnlyStyle={snapshot.hints.readOnlyStyle}
                toggleProps={behavior.getToggleProps()}
                validation={snapshot.validation}
                isLoading={snapshot.loading.lazy && snapshot.loading.isLoading}
                errorId={getValidationErrorId(snapshot.id)}
            >
                <div
                    className={classNames("widget-combobox-selected-items", {
                        "widget-combobox-custom-content": customContentEverywhere
                    })}
                >
                    <input
                        className={classNames("widget-combobox-input", {
                            "widget-combobox-input-nofilter": !snapshot.filterable || snapshot.readOnly
                        })}
                        {...behavior.getInputProps()}
                    />
                    <InputPlaceholder isEmpty={!snapshot.value} type={customContentEverywhere ? "custom" : "text"}>
                        {snapshot.selectedContent}
                    </InputPlaceholder>
                </div>
                {!snapshot.readOnly && snapshot.clearable && snapshot.value !== null && (
                    <button className="widget-combobox-clear-button" {...behavior.getClearProps()}>
                        <ClearButton />
                    </button>
                )}
            </ComboboxWrapper>
            <SingleSelectionMenu
                snapshot={snapshot}
                behavior={behavior}
                isOpen={isOpen}
                alwaysOpen={keepMenuOpen}
                floatingRef={popover.setFloating}
                floatingStyles={popover.styles}
            />
        </div>
    );
}
