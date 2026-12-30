import classNames from "classnames";
import { ReactElement } from "react";
import { ClearButton } from "../../assets/icons";
import { CaptionContent, getValidationErrorId } from "../../helpers/utils";
import { useCaptionTooltip } from "../../hooks/useCaptionTooltip";
import { useComboboxBehavior } from "../../hooks/useComboboxBehavior";
import { useComboboxPopover } from "../../hooks/useComboboxPopover";
import { CaptionTooltip } from "../CaptionTooltip";
import { ComboboxWrapper } from "../ComboboxWrapper";
import { OptionContent } from "../OptionContent";
import { InputPlaceholder } from "../Placeholder";
import { SelectionProps } from "../SelectionProps";
import { SingleSelectionMenu } from "./SingleSelectionMenu";

export function SingleSelection({ snapshot, keepMenuOpen, className }: SelectionProps): ReactElement {
    const behavior = useComboboxBehavior(snapshot);
    const popover = useComboboxPopover(behavior.isOpen, { alwaysOpen: keepMenuOpen });
    const isOpen = behavior.isOpen || keepMenuOpen === true;
    const customContentEverywhere = snapshot.settings.customContentType === "yes";
    const captionTooltip = useCaptionTooltip({
        id: snapshot.id,
        text: customContentEverywhere ? undefined : (snapshot.selected?.caption ?? snapshot.placeholder),
        isMenuOpen: isOpen
    });

    return (
        <div
            className={classNames("widget-combobox", className)}
            {...behavior.getRootProps()}
            {...captionTooltip.getRootProps()}
        >
            <ComboboxWrapper
                ref={popover.setReference}
                isOpen={isOpen}
                readOnly={snapshot.readOnly}
                readOnlyStyle={snapshot.settings.readOnlyStyle}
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
                        {...captionTooltip.getInputProps(behavior.getInputProps())}
                    />
                    <InputPlaceholder
                        ref={captionTooltip.captionRef}
                        isEmpty={!snapshot.value}
                        type={customContentEverywhere ? "custom" : "text"}
                    >
                        {snapshot.selected ? (
                            <OptionContent
                                option={snapshot.selected}
                                optionContent={snapshot.slots.optionContent}
                                customContentType={snapshot.settings.customContentType}
                                placement="selection"
                            />
                        ) : (
                            <CaptionContent>{snapshot.placeholder}</CaptionContent>
                        )}
                    </InputPlaceholder>
                </div>
                {!snapshot.readOnly && snapshot.clearable && snapshot.value !== null && (
                    <button className="widget-combobox-clear-button" {...behavior.getClearProps()}>
                        <ClearButton />
                    </button>
                )}
            </ComboboxWrapper>
            {captionTooltip.tooltip && <CaptionTooltip {...captionTooltip.tooltip} />}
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
