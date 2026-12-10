import { ReactElement } from "react";
import { useFixtureInput, useFixtureSelect } from "@mendix/component-tests/cosmos";
import { Gallery } from "../../../src/Gallery";
import type { PagingPositionEnum } from "../../../typings/GalleryProps";
import { products } from "../../products";
import { useGallery } from "../../useGallery";

function Buttons(): ReactElement {
    const [pageSize] = useFixtureInput("page size", 8);
    const [pagingPosition] = useFixtureSelect<PagingPositionEnum>("paging position", {
        options: ["bottom", "top", "both"]
    });
    const [showTotalCount] = useFixtureInput("show total count", true);
    const props = useGallery(products, {
        pageSize,
        pagination: "buttons",
        pagingPosition,
        showTotalCount,
        showPagingButtons: "always"
    });
    return <Gallery {...props} />;
}

function VirtualScrolling(): ReactElement {
    const [pageSize] = useFixtureInput("page size", 8);
    return <Gallery {...useGallery(products, { pageSize, pagination: "virtualScrolling" })} />;
}

function LoadMore(): ReactElement {
    const [pageSize] = useFixtureInput("page size", 8);
    return <Gallery {...useGallery(products, { pageSize, pagination: "loadMore" })} />;
}

export default { Buttons, "Virtual scrolling": VirtualScrolling, "Load more": LoadMore };
