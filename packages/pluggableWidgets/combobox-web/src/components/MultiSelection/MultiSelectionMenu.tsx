import { CSSProperties, ReactElement, ReactNode, Ref } from "react";
import { Checkbox } from "../../assets/icons";
import { ComboboxSnapshot } from "../../core/ComboboxSnapshot";
import { ComboboxBehavior } from "../../hooks/useComboboxBehavior";
import { ComboboxMenuWrapper } from "../ComboboxMenuWrapper";
import { ComboboxOptionWrapper } from "../ComboboxOptionWrapper";
import { Loader } from "../Loader";
import { OptionContent } from "../OptionContent";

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
                options.map((option, index) => {
                    const optionProps = behavior.getOptionProps(index);
                    return (
                        <ComboboxOptionWrapper
                            key={option.id}
                            isHighlighted={highlightedIndex === index}
                            isSelected={optionProps["aria-selected"] as boolean | undefined}
                            optionProps={optionProps}
                        >
                            {withCheckbox && (
                                <Checkbox
                                    checked={optionProps["aria-selected"] as boolean | undefined}
                                    id={`${snapshot.id}_${option.id}`}
                                />
                            )}
                            <OptionContent
                                snapshot={snapshot}
                                option={option}
                                placement="menu"
                                htmlFor={`${snapshot.id}_${option.id}`}
                            />
                        </ComboboxOptionWrapper>
                    );
                })}
        </ComboboxMenuWrapper>
    );
}
