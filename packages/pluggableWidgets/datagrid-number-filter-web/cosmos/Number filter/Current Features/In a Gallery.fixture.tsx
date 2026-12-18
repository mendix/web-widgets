import { ReactElement } from "react";
import { defaultSettings, type FilterSettings, PriceGallery } from "../../numberFilter";

function InGallery({ settings, hint }: { settings: FilterSettings; hint: string }): ReactElement {
    return (
        <>
            <p className="proto-idea">{hint}</p>
            <PriceGallery settings={settings} />
        </>
    );
}

const linked: FilterSettings = { ...defaultSettings, defaultFilter: "smallerEqual" };
const withDefault: FilterSettings = { ...defaultSettings, defaultFilter: "greaterEqual", defaultValue: "200" };

export default {
    "Linked to Price": () => (
        <InGallery
            settings={linked}
            hint="Above a Gallery the filter is linked to an attribute (Price), since there is no column to take it from."
        />
    ),
    "With a default value": () => (
        <InGallery
            settings={withDefault}
            hint="With Greater than or equal and 200 as default, the Gallery starts with the pricier products."
        />
    )
};
