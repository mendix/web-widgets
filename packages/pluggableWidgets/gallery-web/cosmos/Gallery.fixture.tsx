import { ReactElement, useMemo } from "react";
import { useFixtureInput, useFixtureSelect, useInMemoryDatasource } from "@mendix/component-tests/cosmos";
import { listExpression, listWidget } from "@mendix/widget-plugin-test-utils";
import { ProductCard } from "./ProductCard";
import { fields, Product, products } from "./products";
import { Gallery } from "../src/Gallery";
import { mockContainerProps } from "../src/utils/mock-container-props";
import type { GalleryContainerProps, PaginationEnum, PagingPositionEnum } from "../typings/GalleryProps";

const key = (p: Product): string => p.id;

function Catalog(): ReactElement {
    const [count] = useFixtureInput("items", products.length);
    const [desktopItems] = useFixtureInput("columns (desktop)", 4);
    const [pageSize] = useFixtureInput("page size", 8);
    const [pagination] = useFixtureSelect<PaginationEnum>("pagination", {
        options: ["buttons", "virtualScrolling", "loadMore"]
    });
    const [pagingPosition] = useFixtureSelect<PagingPositionEnum>("paging position", {
        options: ["bottom", "top", "both"]
    });
    const [showTotalCount] = useFixtureInput("show total count", true);

    const rows = useMemo(() => products.slice(0, Math.max(0, count)), [count]);
    const { datasource, rowOf } = useInMemoryDatasource(rows, { key, fields });
    const content = useMemo(() => listWidget(item => <ProductCard product={rowOf(item)} />), [rowOf]);

    const props: GalleryContainerProps = {
        ...mockContainerProps(),
        datasource,
        content,
        ariaLabelItem: listExpression(item => rowOf(item).name),
        desktopItems,
        tabletItems: 3,
        phoneItems: 1,
        pageSize,
        pagination,
        pagingPosition,
        showTotalCount,
        showPagingButtons: "always",
        showEmptyPlaceholder: "custom",
        emptyPlaceholder: <p>No products match.</p>
    };
    return <Gallery {...props} />;
}

function Loading(): ReactElement {
    const { datasource } = useInMemoryDatasource(products, { key, status: "loading" as never });
    return <Gallery {...mockContainerProps()} datasource={datasource} loadingType="skeleton" />;
}

export default { Catalog, Loading };
