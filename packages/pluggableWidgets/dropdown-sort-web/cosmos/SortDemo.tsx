import { ReactElement, ReactNode, useEffect, useMemo, useRef } from "react";
import { dynamic, ListAttributeValueBuilder } from "@mendix/widget-plugin-test-utils";
import { products } from "../../gallery-web/cosmos/products";
import { useGallery } from "../../gallery-web/cosmos/useGallery";
import { Gallery } from "../../gallery-web/src/Gallery";
import { DropdownSort } from "../src/DropdownSort";
import type { AttributesType, DropdownSortContainerProps } from "../typings/DropdownSortProps";

/** The attributes of the sample products that a Mendix developer could let the end user sort by. */
export const sortableAttributes = [
    { id: "name", caption: "Name", type: "String", entityAttribute: "Product.Name" },
    { id: "category", caption: "Category", type: "Enum", entityAttribute: "Product.Category" },
    { id: "price", caption: "Price", type: "Decimal", entityAttribute: "Product.Price" },
    { id: "inStock", caption: "In stock", type: "Boolean", entityAttribute: "Product.InStock" }
] as const;

export interface SortTexts {
    emptyOptionCaption?: string;
    screenReaderButtonCaption?: string;
    screenReaderInputCaption?: string;
}

export const defaultTexts: SortTexts = {
    emptyOptionCaption: "Sort by",
    screenReaderButtonCaption: "Sort direction",
    screenReaderInputCaption: "Sort attribute"
};

const text = (value: string | undefined): DropdownSortContainerProps["emptyOptionCaption"] =>
    value === undefined ? undefined : dynamic.available(value);

export function useSortProps(texts: SortTexts = defaultTexts): DropdownSortContainerProps {
    const attributes = useMemo(
        () =>
            sortableAttributes.map(({ id, caption, type }): AttributesType => ({
                attribute: new ListAttributeValueBuilder()
                    .withId(id as never)
                    .withType(type)
                    .withSortable(true)
                    .build(),
                caption: dynamic.available(caption)
            })),
        []
    );
    return {
        name: "dropdownSort1",
        class: "",
        attributes,
        emptyOptionCaption: text(texts.emptyOptionCaption),
        screenReaderButtonCaption: text(texts.screenReaderButtonCaption),
        screenReaderInputCaption: text(texts.screenReaderInputCaption)
    };
}

/** What a person does with the widget, in order. */
export interface Step {
    /** The caption of the item to pick in the list, such as "Price". */
    choose?: string;
    /** Click the direction button this many times. */
    flip?: number;
}

const wait = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Drives the real widget like a person would, once it is on the page: open the list, pick an item, click the direction
 * button. The list is a portal on the page body that the input points to.
 */
function Driven({
    stepsJson,
    open,
    children
}: {
    stepsJson: string;
    open: boolean;
    children: ReactNode;
}): ReactElement {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let cancelled = false;
        const steps = JSON.parse(stepsJson) as Step[];
        const input = (): HTMLInputElement | null | undefined =>
            ref.current?.querySelector<HTMLInputElement>("input.dropdown-triggerer");
        const toggleList = async (): Promise<void> => {
            input()?.click();
            await wait(120);
        };
        const run = async (): Promise<void> => {
            await wait(500);
            for (const step of steps) {
                if (cancelled) {
                    return;
                }
                if (step.choose !== undefined) {
                    await toggleList();
                    const list = document.getElementById(input()?.getAttribute("aria-controls") ?? "");
                    const item = Array.from(list?.querySelectorAll("li") ?? []).find(
                        li => li.textContent === step.choose
                    );
                    item?.click();
                    await wait(150);
                }
                for (let flip = 0; flip < (step.flip ?? 0); flip++) {
                    ref.current?.querySelector<HTMLButtonElement>("button.btn-sort")?.click();
                    await wait(150);
                }
            }
            if (open && !cancelled) {
                await toggleList();
            }
        };
        run().catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, [stepsJson, open]);
    return <div ref={ref}>{children}</div>;
}

/** The real Gallery with the real Drop-down sort in its filter area, which is where the widget has to be. */
export function SortDemo({
    texts = defaultTexts,
    steps = [],
    open = false,
    copies = 1,
    below
}: {
    texts?: SortTexts;
    steps?: Step[];
    open?: boolean;
    /** How many sort widgets sit in the Gallery. A Gallery lets only one of them sort. */
    copies?: number;
    below?: ReactNode;
}): ReactElement {
    const sortProps = useSortProps(texts);
    const gallery = useGallery(products, { desktopItems: 4, pageSize: 8, showPagingButtons: "always" });
    return (
        <>
            <Gallery
                {...gallery}
                filtersPlaceholder={
                    <Driven stepsJson={JSON.stringify(steps)} open={open}>
                        <div style={{ maxWidth: 320 }}>
                            {Array.from({ length: copies }, (_, index) => (
                                <DropdownSort key={index} {...sortProps} />
                            ))}
                        </div>
                    </Driven>
                }
            />
            {below}
        </>
    );
}
