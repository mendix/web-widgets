import type { AttributeMetaData } from "mendix";
import { ReactElement, useMemo } from "react";
import { ListAttributeValueBuilder } from "@mendix/widget-plugin-test-utils";
import { products } from "../../../../gallery-web/cosmos/products";
import { useGallery } from "../../../../gallery-web/cosmos/useGallery";
import { Gallery } from "../../../../gallery-web/src/Gallery";
import { textFilter } from "../../useTextFilter";

const attribute = (id: string): AttributeMetaData<string> =>
    new ListAttributeValueBuilder<string>()
        .withId(id)
        .withType("String")
        .withFormatter(
            value => value,
            value => ({ valid: true, value })
        )
        .withFilterable(true)
        .build() as AttributeMetaData<string>;

function InGallery({ ids, placeholder, note }: { ids: string[]; placeholder: string; note: string }): ReactElement {
    const attributes = useMemo(() => ids.map(id => ({ attribute: attribute(id) })), [ids]);
    const filter = textFilter({ attrChoice: "linked", delay: 200, placeholder }, { attributes });
    return (
        <>
            <p className="proto-idea">{note}</p>
            <Gallery {...useGallery(products)} filtersPlaceholder={filter} />
        </>
    );
}

const nameOnly = ["name"];
const nameOrCategory = ["name", "category"];

export default {
    "One attribute": () => (
        <InGallery
            ids={nameOnly}
            placeholder="Search by name"
            note="In a Gallery the developer chooses the attribute: Filter attributes is Custom, and the filter is linked to the Gallery's data source."
        />
    ),
    "Several attributes": () => (
        <InGallery
            ids={nameOrCategory}
            placeholder="Search name or category"
            note="With several attributes, an item matches when any of them matches the text. Type “chairs”: only the category says chairs in the plural, so it shows with several attributes and not with one."
        />
    )
};
