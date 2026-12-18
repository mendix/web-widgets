import { barsData, Demo, json, textAttribute, titledLayout } from "../../customChart";

const data = json(barsData);

export default {
    "Static layout": () => (
        <Demo
            hint="The Static layout is a JSON object of Plotly layout options. Here it sets a title and the titles of both axes."
            patch={{ dataStatic: data, layoutStatic: json(titledLayout) }}
        />
    ),
    "Attribute over static": () => (
        <Demo
            hint="The layout Source attribute is merged over the Static layout, and the attribute wins where both set the same option. Static sets the title and a gray plot background, the attribute changes the title and the title of the x axis."
            patch={{
                dataStatic: data,
                layoutStatic: json({ ...titledLayout, title: { text: "Static title" }, plot_bgcolor: "#f2f3f7" }),
                layoutAttribute: textAttribute(
                    json({
                        title: { text: "Title from the attribute" },
                        xaxis: { title: { text: "Month, from the attribute" } }
                    })
                )
            }}
        />
    ),
    "Sample layout": () => (
        <Demo
            hint="Sample layout works like sample data: it is used while the layout Source attribute is empty."
            patch={{
                dataStatic: data,
                sampleLayout: json({ ...titledLayout, title: { text: "Title from the sample layout" } })
            }}
        />
    ),
    "What the widget adds": () => (
        <Demo
            hint="With no layout at all the widget still sets a few things: the Open Sans font, a 60 px margin on every side, a constant-size legend, and a size taken from the box it sits in."
            patch={{ dataStatic: data }}
        />
    ),
    "Overriding the defaults": () => (
        <Demo
            hint="Layout JSON wins over what the widget adds. Here it sets a 70 px left margin and 20 px right and bottom margins, a larger font and a legend under the chart."
            patch={{
                dataStatic: data,
                layoutStatic: json({
                    ...titledLayout,
                    margin: { l: 70, r: 20, t: 60, b: 20 },
                    font: { size: 16 },
                    legend: { orientation: "h", y: -0.2 }
                })
            }}
        />
    )
};
