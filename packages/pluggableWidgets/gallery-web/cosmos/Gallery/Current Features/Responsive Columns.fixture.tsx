import { ReactElement } from "react";
import { useFixtureInput } from "@mendix/component-tests/cosmos";
import { Gallery } from "../../../src/Gallery";
import { products } from "../../products";
import { useGallery } from "../../useGallery";

export default function ResponsiveColumns(): ReactElement {
    const [desktopItems] = useFixtureInput("columns (desktop)", 4);
    const [tabletItems] = useFixtureInput("columns (tablet)", 3);
    const [phoneItems] = useFixtureInput("columns (phone)", 1);
    return <Gallery {...useGallery(products, { desktopItems, tabletItems, phoneItems })} />;
}
