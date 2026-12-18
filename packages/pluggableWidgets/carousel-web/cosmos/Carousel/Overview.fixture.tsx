import { ReactElement, useRef, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { Carousel } from "../../src/Carousel";
import { carouselPaneTitle, carouselTabs, defaultSettings } from "../carouselPane";
import { Readout } from "../Demo";
import { CarouselSettings, useCarousel } from "../useCarousel";

function Widget({ settings }: { settings: Required<CarouselSettings> }): ReactElement {
    const { props } = useCarousel(settings);
    return <Carousel {...props} />;
}

export default function Overview(): ReactElement {
    const [settings, setSettings] = useState(defaultSettings);
    const hostRef = useRef<HTMLDivElement>(null);
    const tabs = carouselTabs(settings, (key, value) => {
        setSettings(current => ({
            ...current,
            [key]: typeof value === "number" && !Number.isFinite(value) ? 1 : value
        }));
    });
    return (
        <StudioPro title={carouselPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Carousel is for.</strong> It shows the objects of a list as slides, one or several at a
                time, with arrows and dots to move between them. A Mendix developer connects it to a data source and
                designs one slide in the Content placeholder, and the widget repeats it for every object. It suits
                featured items, picture galleries and short tours. The developer chooses the controls, how many slides
                show at once, and whether it plays by itself.
            </p>
            <div className="carousel-demo">
                <div className="carousel-frame" ref={hostRef}>
                    {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
                    <Widget key={JSON.stringify(settings)} settings={settings} />
                </div>
                <Readout host={hostRef} />
            </div>
        </StudioPro>
    );
}
