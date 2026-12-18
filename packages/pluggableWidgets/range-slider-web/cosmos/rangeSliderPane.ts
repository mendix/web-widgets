import { PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { getProperties } from "../src/RangeSlider.editorConfig";
import rangeSliderXml from "../src/RangeSlider.xml?raw";
import type { RangeSliderContainerProps, RangeSliderPreviewProps } from "../typings/RangeSliderProps";

const definition = parseWidgetXml(rangeSliderXml);

// What Studio Pro would show for the fixtures' data.
const summaries = {
    lowerBoundAttribute: "Offer.PriceFrom (Decimal)",
    upperBoundAttribute: "Offer.PriceTo (Decimal)",
    minAttribute: "Offer.Minimum (Decimal)",
    maxAttribute: "Offer.Maximum (Decimal)",
    stepAttribute: "Offer.Step (Decimal)",
    expressionMinimumValue: "0",
    expressionMaximumValue: "100",
    expressionStepSize: "1",
    tooltipLower: "Lowest price",
    tooltipUpper: "Highest price"
};

export const rangeSliderPaneTitle = "Edit Range Slider 'rangeSlider1'";

/**
 * The Range slider's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * RangeSlider.xml, and RangeSlider.editorConfig hides them, so the pane follows the code as Studio Pro does.
 */
export function rangeSliderTabs(
    props: RangeSliderContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    return tabsFromDefinition<RangeSliderPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        summaries,
        onChange,
        // Studio Pro on the desktop shows every property: "Enable advanced options" belongs to the web modeler.
        editor: { getProperties: (values, defaultProperties) => getProperties(values, defaultProperties, "desktop") },
        editorValues: { readOnly: false }
    }).filter(tab => tab.groups.length > 0);
}
