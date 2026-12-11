import { CSSProperties, ReactElement, Ref } from "react";
import { ComboboxSnapshot } from "../../core/ComboboxSnapshot";
import { ComboboxBehavior } from "../../hooks/useComboboxBehavior";
import { ComboboxMenuWrapper } from "../ComboboxMenuWrapper";
import { ComboboxOptionWrapper } from "../ComboboxOptionWrapper";
import { Loader } from "../Loader";
import { OptionContent } from "../OptionContent";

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
                    <ComboboxOptionWrapper
                        key={option.id}
                        isHighlighted={alwaysOpen ? false : behavior.highlightedIndex === index}
                        isSelected={option.selected}
                        optionProps={behavior.getOptionProps(index)}
                    >
                        <OptionContent snapshot={snapshot} option={option} placement="menu" />
                    </ComboboxOptionWrapper>
                ))}
        </ComboboxMenuWrapper>
    );
}
