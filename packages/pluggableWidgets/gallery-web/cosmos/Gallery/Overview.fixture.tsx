import { ReactElement, useMemo, useState } from "react";
import { useFixtureInput } from "@mendix/component-tests/cosmos";
import { Gallery } from "../../src/Gallery";
import type { GalleryContainerProps } from "../../typings/GalleryProps";
import { galleryPaneTitle, galleryTabs } from "../galleryPane";
import { products } from "../products";
import { errorsIn, StudioPro } from "../StudioPro";
import { useGallery } from "../useGallery";

type Settings = Partial<GalleryContainerProps>;

export default function Overview(): ReactElement {
    const [count] = useFixtureInput("items", products.length);
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({ desktopItems: 4, pageSize: 8, showPagingButtons: "always" });
    const [applied, setApplied] = useState(settings);
    const rows = useMemo(() => products.slice(0, Math.max(0, count)), [count]);
    const props = useGallery(rows, applied);
    const tabs = galleryTabs({ ...props, ...settings }, (key, value) => {
        const next = { ...settings, [key]: value };
        setSettings(next);
        if (errorsIn(galleryTabs({ ...props, ...next })).length === 0) {
            setApplied(next);
        }
    });
    return (
        <StudioPro title={galleryPaneTitle} tabs={tabs} defaultOpen>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <p className="proto-idea">
                <strong>What the Gallery is for.</strong> It shows a list of objects as a responsive grid of items, like
                products, people or projects. A Mendix developer connects it to a data source and designs one item in
                the Content placeholder, and the widget repeats it for every object and handles paging and loading. It
                suits lists where a Data grid would feel too dense. Items can be clickable or selectable, and filters go
                above them in the Filters placeholder.
            </p>
            <Gallery key={JSON.stringify(applied)} {...props} />
        </StudioPro>
    );
}
