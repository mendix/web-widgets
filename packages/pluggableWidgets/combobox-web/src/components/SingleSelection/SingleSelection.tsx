import classNames from "classnames";
import { Fragment, KeyboardEventHandler, ReactElement, useMemo, useRef } from "react";
import { ClearButton } from "../../assets/icons";
import { SingleSelector } from "../../helpers/types";
import { getInputLabel, getValidationErrorId } from "../../helpers/utils";
import { useDownshiftSingleSelectProps } from "../../hooks/useDownshiftSingleSelectProps";
import { useFloatingMenu } from "../../hooks/useFloatingMenu";
import { useLazyLoading } from "../../hooks/useLazyLoading";
import { ComboboxWrapper } from "../ComboboxWrapper";
import { InputPlaceholder } from "../Placeholder";
import { SelectionProps } from "../SelectionProps";
import { SingleSelectionMenu } from "./SingleSelectionMenu";

export function SingleSelection({ core, snapshot, keepMenuOpen }: SelectionProps<SingleSelector>): ReactElement {
    // Behaviour hooks still read the selector through the core; the markup reads the snapshot only.
    const { selector } = core;
    const inputId = snapshot.id;
    const tabIndex = snapshot.tabIndex ?? 0;
    const {
        getInputProps,
        getToggleButtonProps,
        getItemProps,
        getMenuProps,
        reset,
        isOpen,
        highlightedIndex,
        selectItem
    } = useDownshiftSingleSelectProps(core, { inputId, labelId: `${inputId}-label` });
    const inputRef = useRef<HTMLInputElement>(null);
    const { refs, floatingStyles } = useFloatingMenu(keepMenuOpen === true ? false : isOpen);
    const { onScroll } = useLazyLoading({
        hasMoreItems: snapshot.loading.hasMore,
        isInfinite: snapshot.loading.lazy,
        isOpen,
        loadMore: snapshot.loadMore,
        datasourceFilter: selector.options.datasourceFilter,
        readOnly: snapshot.readOnly
    });

    const inputLabel = getInputLabel(inputId);
    const errorId = getValidationErrorId(inputId);
    const hasLabel = useMemo(() => Boolean(inputLabel), [inputLabel]);
    const onInputKeyDown = useMemo<KeyboardEventHandler<HTMLInputElement> | undefined>(() => {
        if (!snapshot.clearable) {
            return undefined;
        }

        return e => {
            if (e.key === "Backspace" && e.currentTarget.value === "") {
                selectItem(null);
            }
        };
    }, [snapshot.clearable, selectItem]);

    const inputProps = getInputProps(
        {
            disabled: snapshot.readOnly,
            readOnly: !snapshot.filterable,
            ref: inputRef,
            "aria-required": snapshot.a11y.required,
            "aria-label": !hasLabel && snapshot.a11y.label ? snapshot.a11y.label : undefined,
            onKeyDown: onInputKeyDown
        },
        { suppressRefError: true }
    );
    const customContentEverywhere = snapshot.hints.customContent === "everywhere";
    return (
        <Fragment>
            <ComboboxWrapper
                ref={refs.setReference}
                isOpen={isOpen || keepMenuOpen === true}
                readOnly={snapshot.readOnly}
                readOnlyStyle={snapshot.hints.readOnlyStyle}
                getToggleButtonProps={getToggleButtonProps}
                validation={snapshot.validation}
                isLoading={snapshot.loading.lazy && snapshot.loading.isLoading}
                errorId={errorId}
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
                        tabIndex={tabIndex}
                        {...inputProps}
                        placeholder=" "
                        aria-labelledby={hasLabel ? inputProps["aria-labelledby"] : undefined}
                        aria-describedby={snapshot.a11y.describedBy}
                        aria-invalid={snapshot.validation ? true : undefined}
                    />
                    <InputPlaceholder isEmpty={!snapshot.value} type={customContentEverywhere ? "custom" : "text"}>
                        {snapshot.selectedContent}
                    </InputPlaceholder>
                </div>
                {!snapshot.readOnly && snapshot.clearable && snapshot.value !== null && (
                    <button
                        tabIndex={tabIndex}
                        className="widget-combobox-clear-button"
                        aria-label={snapshot.t("clearSelection")}
                        onClick={e => {
                            e.stopPropagation();
                            inputRef.current?.focus();
                            snapshot.clear();
                            reset();
                        }}
                    >
                        <ClearButton />
                    </button>
                )}
            </ComboboxWrapper>
            <SingleSelectionMenu
                snapshot={snapshot}
                getMenuProps={getMenuProps}
                getItemProps={getItemProps}
                isOpen={isOpen || keepMenuOpen === true}
                highlightedIndex={highlightedIndex}
                alwaysOpen={keepMenuOpen}
                onScroll={onScroll}
                floatingRef={refs.setFloating}
                floatingStyles={floatingStyles}
            />
        </Fragment>
    );
}
