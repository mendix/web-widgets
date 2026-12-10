import type { AttributeMetaData } from "mendix";
import { ReactElement, useMemo } from "react";
import { ListAttributeValueBuilder } from "@mendix/widget-plugin-test-utils";
import DatagridTextFilter from "../../../../datagrid-text-filter-web/src/DatagridTextFilter";
import { Gallery } from "../../../src/Gallery";
import { products } from "../../products";
import { useGallery } from "../../useGallery";

export default function TextFilter(): ReactElement {
    const nameAttr = useMemo(
        () =>
            new ListAttributeValueBuilder<string>()
                .withId("name")
                .withType("String")
                .withFormatter(
                    v => v,
                    v => ({ valid: true, value: v })
                )
                .withFilterable(true)
                .build() as AttributeMetaData<string>,
        []
    );
    const filters = (
        <DatagridTextFilter
            name="nameFilter"
            class=""
            attrChoice="linked"
            attributes={[{ attribute: nameAttr }]}
            defaultFilter="contains"
            adjustable
            delay={300}
        />
    );
    return <Gallery {...useGallery(products)} filtersPlaceholder={filters} />;
}
