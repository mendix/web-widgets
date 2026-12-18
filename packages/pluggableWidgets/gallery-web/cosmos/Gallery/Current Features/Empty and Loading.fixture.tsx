import { ReactElement } from "react";
import { useInMemoryDatasource } from "@mendix/component-tests/cosmos";
import { Gallery } from "../../../src/Gallery";
import { mockContainerProps } from "../../../src/utils/mock-container-props";
import { Product, products } from "../../products";
import { useGallery } from "../../useGallery";

const noProducts: Product[] = [];

function NoItems(): ReactElement {
    return <Gallery {...useGallery(noProducts)} />;
}

function Loading(): ReactElement {
    const { datasource } = useInMemoryDatasource(products, { key: p => p.id, status: "loading" as never });
    return <Gallery {...mockContainerProps()} datasource={datasource} loadingType="skeleton" />;
}

export default { "No items": NoItems, Loading };
