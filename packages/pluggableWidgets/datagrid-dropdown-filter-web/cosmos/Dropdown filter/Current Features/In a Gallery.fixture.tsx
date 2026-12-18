import { ReactElement } from "react";
import type { DatagridDropdownFilterContainerProps } from "../../../typings/DatagridDropdownFilterProps";
import { dropdownFilterProps, GalleryAttribute, ProductGallery } from "../../useDropdownFilter";

function InGallery({
    hint,
    attribute,
    overrides = {}
}: {
    hint: string;
    attribute: GalleryAttribute;
    overrides?: Partial<DatagridDropdownFilterContainerProps>;
}): ReactElement {
    return (
        <>
            <p className="proto-idea">
                <strong>In a Gallery.</strong> {hint}
            </p>
            <ProductGallery filter={dropdownFilterProps(overrides)} attribute={attribute} open />
        </>
    );
}

export default {
    Enumeration: () => (
        <InGallery
            hint="In a Gallery the filter goes in the Filters placeholder, and the developer sets its attribute to Custom."
            attribute="category"
        />
    ),
    Boolean: () => <InGallery hint="A Boolean attribute lists its two values." attribute="inStock" />,
    Multiple: () => (
        <InGallery hint="Several categories at once." attribute="category" overrides={{ multiSelect: true }} />
    )
};
