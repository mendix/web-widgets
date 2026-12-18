import { Big } from "big.js";
import { ReactElement, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { RangeSlider } from "../../src/RangeSlider";
import type { RangeSliderContainerProps } from "../../typings/RangeSliderProps";
import { rangeSliderPaneTitle, rangeSliderTabs } from "../rangeSliderPane";
import { Readout, useRangeSlider } from "../useRangeSlider";

type Settings = Partial<RangeSliderContainerProps>;

const bigProperties = ["staticMinimumValue", "staticMaximumValue", "stepValue"];

// The widget can't draw a track with no length, a step of zero or a negative number of markers.
function usable(settings: Settings): boolean {
    const min = settings.staticMinimumValue ?? new Big(0);
    const max = settings.staticMaximumValue ?? new Big(100);
    const fixedLimits =
        (settings.minValueType ?? "static") === "static" && (settings.maxValueType ?? "static") === "static";
    return (
        (!fixedLimits || min.lt(max)) &&
        (settings.stepValue ?? new Big(1)).gt(0) &&
        (settings.noOfMarkers ?? 1) >= 0 &&
        (settings.decimalPlaces ?? 0) >= 0 &&
        (settings.height ?? 100) > 0
    );
}

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with.
    const [settings, setSettings] = useState<Settings>({});
    const [applied, setApplied] = useState(settings);
    const { props, lower, upper } = useRangeSlider(applied, { lower: 30, upper: 70 });
    const tabs = rangeSliderTabs({ ...props, ...settings }, (key, value) => {
        const next = { ...settings, [key]: bigProperties.includes(key) ? new Big(value as number) : value };
        setSettings(next);
        if (usable(next)) {
            setApplied(next);
        }
    });
    return (
        <StudioPro title={rangeSliderPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Range slider is for.</strong> It lets a person pick a lower and an upper value on one
                track, such as a price range. A Mendix developer binds it to two numeric attributes (Integer, Long or
                Decimal), one for each handle, and sets the minimum, maximum and step size as fixed values, from
                attributes or from expressions. The widget can show tooltips and markers, lie vertically, and run an
                action when the range changes.
            </p>
            <div className="proto-range-demo">
                {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
                <div style={applied.orientation === "vertical" ? { height: 280 } : undefined}>
                    <RangeSlider key={JSON.stringify(applied)} {...props} />
                </div>
                <Readout lower={lower} upper={upper} />
            </div>
        </StudioPro>
    );
}
