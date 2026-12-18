import {
    barsData,
    colors,
    Demo,
    json,
    linesData,
    months,
    north,
    south,
    textAttribute,
    titledLayout
} from "../../customChart";

const layoutStatic = json(titledLayout);

export default {
    "Static data": () => (
        <Demo
            hint="The Static setting holds the data as a JSON list of traces. Here it has two line traces, North and South."
            patch={{ dataStatic: json(linesData), layoutStatic }}
        />
    ),
    "Source attribute": () => (
        <Demo
            hint="The Source attribute holds the same JSON as text, so an app can build the data and change it while it runs. Nothing is typed into the Static setting here."
            patch={{ dataAttribute: textAttribute(json(barsData)), layoutStatic }}
        />
    ),
    "Template and data": () => (
        <Demo
            hint="When a static trace has only styling (no x or y) and the attribute trace has the data, the widget merges them into one trace: the static one gives the type, name and color, the attribute gives the values. Here the chart has one bar trace, North, in blue."
            patch={{
                dataStatic: json([{ type: "bar", name: "North", marker: { color: colors.north } }]),
                dataAttribute: textAttribute(json([{ x: months, y: north }])),
                layoutStatic
            }}
        />
    ),
    "Both carry data": () => (
        <Demo
            hint="When the static trace and the attribute trace both have their own values, the widget keeps both as separate traces. Here a static North line and an attribute South line are drawn together."
            patch={{
                dataStatic: json([{ type: "scatter", mode: "lines+markers", name: "North", x: months, y: north }]),
                dataAttribute: textAttribute(
                    json([{ type: "scatter", mode: "lines+markers", name: "South", x: months, y: south }])
                ),
                layoutStatic
            }}
        />
    ),
    "Sample data": () => (
        <Demo
            hint="Sample data is used when the Source attribute has no data. It is meant for the preview in Studio Pro, and the widget also uses it at runtime while the attribute is empty."
            patch={{ sampleData: json(linesData), layoutStatic }}
        />
    ),
    "Attribute over sample data": () => (
        <Demo
            hint="When the Source attribute does have data, the widget draws it and leaves the sample data out. Here the sample data has lines and the attribute has bars, and only the bars are drawn."
            patch={{ sampleData: json(linesData), dataAttribute: textAttribute(json(barsData)), layoutStatic }}
        />
    )
};
