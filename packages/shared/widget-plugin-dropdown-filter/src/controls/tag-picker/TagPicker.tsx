import cn from "classnames";
import { useCombobox, UseComboboxProps, useMultipleSelection, UseMultipleSelectionProps } from "downshift";
import { observer } from "mobx-react-lite";
import {
    ChangeEventHandler,
    CSSProperties,
    FocusEventHandler,
    ReactElement,
    UIEventHandler,
    useId,
    useRef
} from "react";
import { OptionWithState } from "../../typings/OptionWithState";
import { ClearButton } from "../base/ClearButton";
import { OptionsWrapper } from "../base/OptionsWrapper";
import { useFloatingMenu } from "../hooks/useFloatingMenu";
import { Arrow, classes, Cross } from "../picker-primitives";

interface TagPickerProps {
    selected: OptionWithState[];
    options: OptionWithState[];
    empty: boolean;
    inputPlaceholder: string;
    emptyCaption: string;
    showCheckboxes: boolean;
    selectedStyle?: "boxes" | "text";
    ariaLabel: string;
    clearButtonLabel: string;
    toggleButtonLabel: string;
    selectedValuesLabel: string;
    className?: string;
    style?: CSSProperties;
    useMultipleSelectionProps: () => UseMultipleSelectionProps<OptionWithState>;
    useComboboxProps: () => UseComboboxProps<OptionWithState>;
    onClear: () => void;
    onBlur: () => void;
    onFocus?: FocusEventHandler<HTMLInputElement>;
    onChange: ChangeEventHandler<HTMLInputElement>;
    onMenuScroll?: UIEventHandler<HTMLUListElement>;
}

const cls = classes();

export const TagPicker = observer(function TagPicker(props: TagPickerProps): ReactElement {
    const [inputContainerId, helperText1] = [useId(), useId()];
    const { showCheckboxes, selectedStyle = "boxes", ariaLabel: inputLabel } = props;
    const inputContainerRef = useRef<HTMLDivElement>(null);
    const { getSelectedItemProps, getDropdownProps, removeSelectedItem } = useMultipleSelection(
        props.useMultipleSelectionProps()
    );
    const {
        inputValue,
        isOpen,
        highlightedIndex,
        getInputProps,
        getToggleButtonProps,
        getMenuProps,
        getItemProps,
        openMenu
    } = useCombobox(props.useComboboxProps());
    const { refs, floatingStyles } = useFloatingMenu(isOpen);

    return (
        <div
            className={cn(
                cls.root,
                "form-control",
                {
                    "variant-tag-picker-text": selectedStyle === "text",
                    "variant-tag-picker": selectedStyle === "boxes"
                },
                props.className
            )}
            ref={refs.setReference}
            data-expanded={isOpen}
            data-empty={props.empty ? true : undefined}
            style={props.style}
            onClick={event => {
                if (event.target === event.currentTarget || event.target === inputContainerRef.current) {
                    if (!isOpen) {
                        openMenu();
                    } else {
                        inputContainerRef.current?.querySelector("input")?.focus();
                    }
                }
            }}
        >
            <span id={helperText1} className="sr-only">
                {props.selectedValuesLabel}
            </span>
            <div id={inputContainerId} className={cls.inputContainer} ref={inputContainerRef}>
                {selectedStyle === "boxes" &&
                    props.selected.map((item, index) => (
                        <div
                            className={cls.selectedItem}
                            key={index}
                            {...getSelectedItemProps({ selectedItem: item, index })}
                        >
                            {item.caption}
                            <span
                                className={cls.removeIcon}
                                onClick={e => {
                                    e.stopPropagation();
                                    removeSelectedItem(item);
                                }}
                            >
                                <Cross width="10" height="10" />
                            </span>
                        </div>
                    ))}
                <input
                    className={cls.input}
                    {...getInputProps({
                        "aria-label": inputLabel,
                        onBlur: props.onBlur,
                        onFocus: props.onFocus,
                        onChange: props.onChange,
                        placeholder: props.empty ? (isOpen ? props.inputPlaceholder : props.emptyCaption) : undefined,
                        ...getDropdownProps(),
                        "aria-describedby": props.empty ? undefined : `${helperText1} ${inputContainerId}`
                    })}
                />
                {selectedStyle === "text" && props.selected.length > 0 && (
                    <div className={cn(cls.selectedItem, inputValue && `${cls.selectedItem}-hidden`)}>
                        {props.selected.map(item => item.caption).join(", ")}
                    </div>
                )}
            </div>
            <ClearButton
                cls={cls}
                label={props.clearButtonLabel}
                onClick={() => {
                    props.onClear();
                    inputContainerRef.current?.querySelector("input")?.focus();
                }}
                visible={!props.empty}
            />
            <button className={cls.toggle} {...getToggleButtonProps({ "aria-label": props.toggleButtonLabel })}>
                <Arrow className={cls.stateIcon} />
            </button>
            <OptionsWrapper
                cls={cls}
                label={inputLabel}
                ref={refs.setFloating}
                style={floatingStyles}
                onMenuScroll={props.onMenuScroll}
                isOpen={isOpen}
                options={props.options}
                highlightedIndex={highlightedIndex}
                showCheckboxes={showCheckboxes}
                getMenuProps={getMenuProps}
                getItemProps={getItemProps}
            />
        </div>
    );
});
