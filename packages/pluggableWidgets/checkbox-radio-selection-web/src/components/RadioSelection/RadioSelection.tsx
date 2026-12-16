import classNames from "classnames";
import { ChangeEvent, MouseEvent, ReactElement } from "react";
import { getValidationErrorId, ValidationAlert } from "@mendix/widget-plugin-component-kit/Alert";
import { If } from "@mendix/widget-plugin-component-kit/If";
import { SelectionBaseProps, SingleSelector } from "../../helpers/types";
import { useWrapperProps } from "../../hooks/useWrapperProps";
import { CaptionContent } from "../CaptionContent";
import { Placeholder } from "../Placeholder";

export function RadioSelection({
    selector,
    tabIndex = 0,
    inputId,
    ariaRequired,
    ariaLabel,
    readOnlyStyle,
    groupName,
    noOptionsText
}: SelectionBaseProps<SingleSelector>): ReactElement {
    const asSingleCheckbox = selector.controlType === "checkbox";

    const allOptions = selector.options.getAll();
    const checkboxOption = asSingleCheckbox ? (allOptions.includes("true") ? "true" : allOptions[0]) : undefined;
    const options: string[] = asSingleCheckbox ? (checkboxOption ? [checkboxOption] : []) : allOptions;

    const currentId = selector.currentId;
    const isReadOnly = selector.readOnly;
    const name = groupName?.value ?? inputId;

    const validation = selector.validation;
    const errorId = getValidationErrorId(inputId);

    const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
        if (isReadOnly) {
            return;
        }

        if (asSingleCheckbox) {
            selector.setValue(e.target.checked ? "true" : "false");
        } else {
            selector.setValue(e.target.value);
        }
    };

    return (
        <div
            {...useWrapperProps({
                inputId,
                isReadOnly,
                isCheckbox: asSingleCheckbox,
                readOnlyStyle,
                ariaRequired,
                ariaLabel,
                validationErrorId: validation && !asSingleCheckbox ? errorId : undefined
            })}
        >
            {options.map((optionId, index) => {
                const isSelected = currentId === optionId;
                const controlId = `${inputId}-${selector.controlType}-${index}`;
                if (isReadOnly && !isSelected && readOnlyStyle === "text") {
                    return null;
                }

                return (
                    <div
                        key={optionId}
                        className={classNames("widget-checkbox-radio-selection-item", `${selector.controlType}-item`, {
                            "widget-checkbox-radio-selection-item-selected": isSelected
                        })}
                    >
                        <If condition={!isReadOnly || readOnlyStyle !== "text"}>
                            <input
                                type={selector.controlType}
                                id={controlId}
                                name={name}
                                value={optionId}
                                checked={isSelected}
                                disabled={isReadOnly}
                                tabIndex={tabIndex}
                                onChange={handleChange}
                                aria-describedby={asSingleCheckbox && validation ? errorId : undefined}
                                aria-invalid={asSingleCheckbox && validation ? true : undefined}
                            />
                        </If>
                        <CaptionContent
                            onClick={(e: MouseEvent<HTMLDivElement>) => {
                                e.preventDefault();
                                e.stopPropagation();
                                e.nativeEvent.stopImmediatePropagation();
                                if (!isReadOnly) {
                                    selector.setValue(asSingleCheckbox ? (isSelected ? "false" : "true") : optionId);
                                }
                            }}
                            htmlFor={controlId}
                        >
                            {selector.caption.render(optionId)}
                        </CaptionContent>
                    </div>
                );
            })}
            {options.length === 0 && <Placeholder noOptionsText={noOptionsText} />}
            {validation && <ValidationAlert id={errorId}>{validation}</ValidationAlert>}
        </div>
    );
}
