import { CSSProperties, memo, ReactElement, Ref } from "react";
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
    getOptionProps: ComboboxBehavior["getOptionProps"];
    optionContent: ComboboxSnapshot["slots"]["optionContent"];
    customContentType: ComboboxSettings["customContentType"];
}

/** Re-renders only when its own option, position or highlight changes. */
const OptionRow = memo(function OptionRow(props: OptionRowProps): ReactElement {
    const { option, index, highlighted, getOptionProps, optionContent, customContentType } = props;
    return (
        <ComboboxOptionWrapper
            isHighlighted={highlighted}
            isSelected={option.selected}
            optionProps={getOptionProps(index)}
        >
            <OptionContent
                option={option}
                optionContent={optionContent}
                customContentType={customContentType}
                placement="menu"
            />
        </ComboboxOptionWrapper>
    );
});

interface ComboboxMenuProps {
    snapshot: ComboboxSnapshot;
    behavior: ComboboxBehavior;
    isOpen: boolean;
    alwaysOpen?: boolean;
    floatingRef?: Ref<HTMLDivElement>;
    floatingStyles?: CSSProperties;
}

export function SingleSelectionMenu({
    snapshot,
    behavior,
    isOpen,
    alwaysOpen,
    floatingRef,
    floatingStyles
}: ComboboxMenuProps): ReactElement {
    const { options, loading } = snapshot;

    return (
        <ComboboxMenuWrapper
            alwaysOpen={alwaysOpen}
            floatingRef={floatingRef}
            floatingStyles={floatingStyles}
            menuProps={behavior.getMenuProps()}
            isEmpty={options.length <= 0}
            isLoading={loading.isLoading}
            isOpen={isOpen}
            lazyLoading={loading.lazy}
            loader={
                <Loader
                    isLoading={loading.isLoading}
                    isOpen={isOpen}
                    lazyLoading={loading.lazy}
                    loadingType={snapshot.settings.loadingType}
                    withCheckbox={false}
                    isEmpty={options.length === 0}
                />
            }
            menuFooterContent={snapshot.slots.menuFooter}
            noOptionsText={snapshot.t("noOptions")}
        >
            {isOpen &&
                options.map((option, index) => (
                    <OptionRow
                        key={option.id}
                        option={option}
                        index={index}
                        highlighted={alwaysOpen ? false : behavior.highlightedIndex === index}
                        getOptionProps={behavior.getOptionProps}
                        optionContent={snapshot.slots.optionContent}
                        customContentType={snapshot.settings.customContentType}
                    />
                ))}
        </ComboboxMenuWrapper>
    );
}
