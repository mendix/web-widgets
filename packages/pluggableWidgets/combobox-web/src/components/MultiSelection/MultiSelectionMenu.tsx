import { CSSProperties, memo, ReactElement, ReactNode, Ref } from "react";
import { Checkbox } from "../../assets/icons";
import { ComboboxOptionSnapshot, ComboboxSettings, ComboboxSnapshot } from "../../core/ComboboxSnapshot";
import { ComboboxBehavior } from "../../hooks/useComboboxBehavior";
import { ComboboxMenuWrapper } from "../ComboboxMenuWrapper";
import { ComboboxOptionWrapper } from "../ComboboxOptionWrapper";
import { Loader } from "../Loader";
import { OptionContent } from "../OptionContent";

interface OptionRowProps {
    option: ComboboxOptionSnapshot;
    index: number;
    highlighted: boolean;
    /** Quirk kept as released: while the selector has no value at all, options get no aria-selected. */
    valueUnset: boolean;
    withCheckbox: boolean;
    widgetId: string;
    getOptionProps: ComboboxBehavior["getOptionProps"];
    optionContent: ComboboxSnapshot["slots"]["optionContent"];
    customContentType: ComboboxSettings["customContentType"];
}

/** Re-renders only when its own option, position or highlight changes. */
const OptionRow = memo(function OptionRow(props: OptionRowProps): ReactElement {
    const { option, index, highlighted, valueUnset, withCheckbox, widgetId, getOptionProps } = props;
    const selected = valueUnset ? undefined : option.selected;
    return (
        <ComboboxOptionWrapper isHighlighted={highlighted} isSelected={selected} optionProps={getOptionProps(index)}>
            {withCheckbox && <Checkbox checked={selected} id={`${widgetId}_${option.id}`} />}
            <OptionContent
                option={option}
                optionContent={props.optionContent}
                customContentType={props.customContentType}
                placement="menu"
                htmlFor={`${widgetId}_${option.id}`}
            />
        </ComboboxOptionWrapper>
    );
});

interface MultiSelectionMenuProps {
    snapshot: ComboboxSnapshot;
    behavior: ComboboxBehavior;
    menuHeaderContent?: ReactNode;
    floatingRef?: Ref<HTMLDivElement>;
    floatingStyles?: CSSProperties;
}

export function MultiSelectionMenu({
    snapshot,
    behavior,
    menuHeaderContent,
    floatingRef,
    floatingStyles
}: MultiSelectionMenuProps): ReactElement {
    const { options, loading } = snapshot;
    const { isOpen, highlightedIndex } = behavior;
    const withCheckbox = snapshot.settings.selectionMethod === "checkbox";

    return (
        <ComboboxMenuWrapper
            floatingRef={floatingRef}
            floatingStyles={floatingStyles}
            menuProps={behavior.getMenuProps()}
            highlightedIndex={highlightedIndex}
            isEmpty={options.length <= 0}
            isLoading={loading.isLoading}
            isOpen={isOpen}
            lazyLoading={loading.lazy}
            loader={
                <Loader
                    isEmpty={options.length === 0}
                    isLoading={loading.isLoading}
                    isOpen={isOpen}
                    lazyLoading={loading.lazy}
                    loadingType={snapshot.settings.loadingType}
                    withCheckbox={withCheckbox}
                />
            }
            menuFooterContent={snapshot.slots.menuFooter}
            menuHeaderContent={menuHeaderContent}
            noOptionsText={snapshot.t("noOptions")}
        >
            {isOpen &&
                options.map((option, index) => (
                    <OptionRow
                        key={option.id}
                        option={option}
                        index={index}
                        highlighted={highlightedIndex === index}
                        valueUnset={snapshot.value === null}
                        withCheckbox={withCheckbox}
                        widgetId={snapshot.id}
                        getOptionProps={behavior.getOptionProps}
                        optionContent={snapshot.slots.optionContent}
                        customContentType={snapshot.settings.customContentType}
                    />
                ))}
        </ComboboxMenuWrapper>
    );
}
