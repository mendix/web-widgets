import { barsData, Demo, json, linesData, textAttribute, titledLayout } from "../../customChart";

const data = json(barsData);
const layout = json({ ...titledLayout, title: { text: "A valid layout" } });

export default {
    "Nothing set": () => (
        <Demo
            hint="With no data, layout or configuration the widget draws an empty chart and shows no message."
            patch={{}}
        />
    ),
    "Broken data JSON": () => (
        <Demo
            hint="The data setting is not valid JSON. The widget draws no traces, still applies the layout, shows no message to the person, and logs an error to the browser console."
            patch={{ dataStatic: '[{"type":"bar","x":["a","b"],"y":[1,', layoutStatic: layout }}
        />
    ),
    "Data that is not a list": () => (
        <Demo
            hint="The data is valid JSON but an object, not a list of traces. The widget draws no traces and shows no message."
            patch={{ dataStatic: '{"type":"bar","x":["a","b"],"y":[1,2]}', layoutStatic: layout }}
        />
    ),
    "Broken layout JSON": () => (
        <Demo
            hint="The layout is not valid JSON. The widget ignores all of it, so the chart is drawn with the widget's own defaults and no title, and an error is logged to the console."
            patch={{ dataStatic: data, layoutStatic: '{"title": {"text": "A title' }}
        />
    ),
    "Broken configuration JSON": () => (
        <Demo
            hint="The configuration is not valid JSON, so the widget ignores it and uses its default: the tool bar stays hidden even though the text asks for it."
            patch={{ dataStatic: data, layoutStatic: layout, configurationOptions: '{"displayModeBar": true' }}
        />
    ),
    "Attribute still loading": () => (
        <Demo
            hint="While the Source attribute is loading it has no value, so the widget draws the sample data (here, lines) until the real data arrives."
            patch={{
                sampleData: json(linesData),
                dataAttribute: textAttribute(undefined, { state: "loading" }),
                layoutStatic: layout
            }}
        />
    ),
    "Attribute not available": () => (
        <Demo
            hint="When the Source attribute is not available and there is no sample data, the widget draws an empty chart, with no message."
            patch={{ dataAttribute: textAttribute(undefined, { state: "unavailable" }), layoutStatic: layout }}
        />
    )
};
