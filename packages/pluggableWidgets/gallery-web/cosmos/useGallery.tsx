import { ReactElement, useMemo } from "react";
import { useInMemoryDatasource } from "@mendix/component-tests/cosmos";
import { listExpression, listWidget } from "@mendix/widget-plugin-test-utils";
import { ProductCard } from "./ProductCard";
import { fields, Product } from "./products";
import { mockContainerProps } from "../src/utils/mock-container-props";
import type { GalleryContainerProps } from "../typings/GalleryProps";

const key = (p: Product): string => p.id;

const defaultCard = (product: Product): ReactElement => <ProductCard product={product} />;

export function useGallery(
    rows: Product[],
    overrides: Partial<GalleryContainerProps> = {},
    renderCard: (product: Product) => ReactElement = defaultCard
): GalleryContainerProps {
    const { datasource, rowOf } = useInMemoryDatasource(rows, { key, fields });
    const content = useMemo(() => listWidget(item => renderCard(rowOf(item))), [rowOf, renderCard]);
    return {
        ...mockContainerProps(),
        datasource,
        content,
        ariaLabelItem: listExpression(item => rowOf(item).name),
        desktopItems: 4,
        tabletItems: 3,
        phoneItems: 1,
        pageSize: 12,
        showTotalCount: true,
        showPagingButtons: "auto",
        showEmptyPlaceholder: "custom",
        emptyPlaceholder: <p>No products match.</p>,
        ...overrides
    };
}
