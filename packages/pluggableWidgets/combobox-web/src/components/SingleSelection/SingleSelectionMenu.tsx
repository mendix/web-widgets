import { UseComboboxPropGetters } from "downshift/typings";
import { CSSProperties, ReactElement, Ref } from "react";
import { ComboboxSnapshot } from "../../core/ComboboxSnapshot";
import { ComboboxMenuWrapper } from "../ComboboxMenuWrapper";
import { ComboboxOptionWrapper } from "../ComboboxOptionWrapper";
import { Loader } from "../Loader";

interface ComboboxMenuProps extends Partial<UseComboboxPropGetters<string>> {
    snapshot: ComboboxSnapshot;
    isOpen: boolean;
    highlightedIndex: number | null;
    alwaysOpen?: boolean;
    onScroll: (e: any) => void;
    floatingRef?: Ref<HTMLDivElement>;
    floatingStyles?: CSSProperties;
}

export function SingleSelectionMenu({
    snapshot,
    isOpen,
    highlightedIndex,
    getMenuProps,
    getItemProps,
    alwaysOpen,
    onScroll,
    floatingRef,
    floatingStyles
}: ComboboxMenuProps): ReactElement {
    const { options, loading } = snapshot;

    return (
        <ComboboxMenuWrapper
            alwaysOpen={alwaysOpen}
            floatingRef={floatingRef}
            floatingStyles={floatingStyles}
            getMenuProps={getMenuProps}
            isEmpty={options.length <= 0}
            isLoading={loading.isLoading}
            isOpen={isOpen}
            lazyLoading={loading.lazy}
            loader={
                <Loader
                    isLoading={loading.isLoading}
                    isOpen={isOpen}
                    lazyLoading={loading.lazy}
                    loadingType={snapshot.hints.loadingType}
                    withCheckbox={false}
                    isEmpty={options.length === 0}
                />
            }
            menuFooterContent={snapshot.slots.menuFooter}
            noOptionsText={snapshot.t("noOptions")}
            onScroll={loading.lazy ? onScroll : undefined}
        >
            {isOpen &&
                options.map((option, index) => (
                    <ComboboxOptionWrapper
                        key={option.id}
                        isHighlighted={alwaysOpen ? false : highlightedIndex === index}
                        isSelected={option.selected}
                        item={option.id}
                        getItemProps={getItemProps}
                        index={index}
                    >
                        {option.content}
                    </ComboboxOptionWrapper>
                ))}
        </ComboboxMenuWrapper>
    );
}
