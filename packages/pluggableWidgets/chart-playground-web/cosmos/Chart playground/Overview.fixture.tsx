import { ReactElement, useState } from "react";
import { PaneTab, StudioPro, yesNoProperty } from "../../../gallery-web/cosmos/StudioPro";
import { PlaygroundDemo } from "../playgroundHost";

export default function Overview(): ReactElement {
    const [slot, setSlot] = useState(true);
    const tabs: PaneTab[] = [
        {
            caption: "General",
            groups: [
                {
                    caption: "General",
                    properties: [{ key: "none", caption: "Properties", staticText: "This widget has no properties" }]
                }
            ]
        },
        {
            caption: "Bar chart (the chart it sits in)",
            groups: [
                {
                    caption: "Advanced",
                    properties: [
                        yesNoProperty("showPlaygroundSlot", "Show playground slot", slot, setSlot),
                        {
                            key: "playground",
                            caption: "Playground slot",
                            staticText: slot ? "1 widget: Chart playground" : "(not shown)"
                        }
                    ]
                }
            ]
        }
    ];
    return (
        <StudioPro
            title="Edit Chart playground 'chartPlayground1'"
            tabs={tabs}
            startTab="Bar chart (the chart it sits in)"
            defaultOpen
        >
            <PlaygroundDemo
                key={String(slot)}
                patch={slot ? undefined : { showPlaygroundSlot: false, playground: undefined }}
                hint={
                    <>
                        <p>
                            <strong>What the Chart playground is for.</strong> It is a helper for easy and quick chart
                            customization. A Mendix developer ticks &ldquo;Show playground slot&rdquo; on a chart and
                            drops the Chart playground widget into that slot. The page then gets a &ldquo;Toggle
                            Editor&rdquo; button that opens a side editor with the chart&rsquo;s layout, each of its
                            traces and its configuration as JSON, and what is typed changes the chart straight away.
                        </p>
                        <p>
                            The changes are only for preview. The widget itself says so: copy the JSON into the chart or
                            trace properties in Studio Pro. The widget has no properties of its own.
                        </p>
                    </>
                }
            />
        </StudioPro>
    );
}
