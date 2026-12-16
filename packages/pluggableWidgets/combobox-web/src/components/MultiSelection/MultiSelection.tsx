import classNames from "classnames";
import { ReactElement } from "react";
import { getValidationErrorId } from "@mendix/widget-plugin-component-kit/Alert";
import { ClearButton } from "../../assets/icons";
import { useComboboxBehavior } from "../../hooks/useComboboxBehavior";
import { useComboboxPopover } from "../../hooks/useComboboxPopover";
import { ComboboxWrapper } from "../ComboboxWrapper";
import { InputPlaceholder } from "../Placeholder";
import { SelectionProps } from "../SelectionProps";
import { MultiSelectionMenu } from "./MultiSelectionMenu";
import { SelectAllButton } from "./SelectAllButton";

export function MultiSelection({ snapshot, keepMenuOpen, className }: SelectionProps): ReactElement {
    const behavior = useComboboxBehavior(snapshot);
    // Guard keepMenuOpen so floating-ui (and its autoUpdate scroll/resize listeners) stay disabled
    // in always-open mode, matching SingleSelection. keepMenuOpen is only set by the editor preview,
    // which renders SingleSelection exclusively, so MultiSelection never receives it at runtime or in
    // preview; this is a defensive guard. The inline always-open branch (alwaysOpen on the menu wrapper)
    // is intentionally not threaded through MultiSelectionMenu because it is unreachable for multi-select.
    const popover = useComboboxPopover(snapshot, { alwaysOpen: keepMenuOpen });
    const isSelectedItemsBoxStyle = snapshot.hints.selectedItemsStyle === "boxes";
    const selectAllProps = snapshot.canSelectAll ? behavior.getSelectAllProps() : undefined;

    return (
        <div className={classNames("widget-combobox", className)} {...behavior.getRootProps()}>
            <ComboboxWrapper
                ref={popover.setReference}
                isOpen={snapshot.isOpen}
                readOnly={snapshot.readOnly}
                readOnlyStyle={snapshot.hints.readOnlyStyle}
                toggleProps={behavior.getToggleProps()}
                validation={snapshot.validation}
                isLoading={snapshot.loading.lazy && snapshot.loading.isLoading}
                isMultiselectActive={snapshot.chips.length > 0}
                errorId={getValidationErrorId(snapshot.id)}
            >
                <div
                    className={classNames(
                        "widget-combobox-selected-items",
                        `widget-combobox-${snapshot.hints.selectedItemsStyle}`
                    )}
                >
                    {isSelectedItemsBoxStyle &&
                        snapshot.chips.map((chip, index) => (
                            <div
                                className="widget-combobox-selected-item"
                                key={chip.id}
                                {...behavior.getChipProps(index)}
                            >
                                {chip.content}
                                {!snapshot.readOnly && (
                                    <span
                                        className="icon widget-combobox-clear-button"
                                        {...behavior.getChipRemoveProps(index)}
                                    >
                                        <ClearButton size={10} />
                                    </span>
                                )}
                            </div>
                        ))}
                    <input
                        className={classNames("widget-combobox-input", {
                            "widget-combobox-input-nofilter": !snapshot.filterable
                        })}
                        {...behavior.getInputProps()}
                    />
                    <InputPlaceholder isEmpty={snapshot.chips.length <= 0}>{snapshot.selectedContent}</InputPlaceholder>
                </div>

                {!snapshot.readOnly && snapshot.clearable && snapshot.value !== null && snapshot.value.length > 0 && (
                    <button className="widget-combobox-clear-button" {...behavior.getClearProps()}>
                        <ClearButton />
                    </button>
                )}
            </ComboboxWrapper>
            <MultiSelectionMenu
                menuHeaderContent={
                    selectAllProps ? (
                        <SelectAllButton
                            disabled={selectAllProps.disabled}
                            value={selectAllProps.checked}
                            id={selectAllProps.id}
                            ariaLabel={selectAllProps["aria-label"]}
                            onChange={selectAllProps.onChange}
                        />
                    ) : undefined
                }
                snapshot={snapshot}
                behavior={behavior}
                floatingRef={popover.setFloating}
                floatingStyles={popover.styles}
            />
        </div>
    );
}
