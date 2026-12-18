import { Demo, companiesIn, staticLine } from "../../bubbleChart";

const europe = (options: Parameters<typeof staticLine>[2]) => () => [
    staticLine("Europe", companiesIn("Europe"), options)
];

export default {
    "Auto scale": () => (
        <Demo
            hint="Auto scale is on (the default) with a scale factor of 10. The biggest bubble is 10 percent of the average of the Width and Height settings, and the other bubbles follow their size attribute. The widget uses the numbers in those settings (100 for 100 percent, and 360 pixels), not the size on screen, so the biggest bubble, Cirrus with 520 employees, is 23 pixels wide."
            lines={europe({ autosize: true, sizeref: 10 })}
            patch={{ showLegend: false }}
        />
    ),
    "Auto scale, larger": () => (
        <Demo
            hint="Auto scale with a scale factor of 25: the biggest bubble is 25 percent of that average, which is 58 pixels here."
            lines={europe({ autosize: true, sizeref: 25 })}
            patch={{ showLegend: false }}
        />
    ),
    "Fixed scale": () => (
        <Demo
            hint="Auto scale is off and the scale factor is 100: the size attribute is the diameter in pixels, so 520 employees is a bubble 520 pixels wide. Use it when the size attribute already holds pixels."
            lines={europe({ autosize: false, sizeref: 100 })}
            patch={{ showLegend: false }}
        />
    ),
    "Fixed scale, smaller": () => (
        <Demo
            hint="Auto scale is off and the scale factor is 10: the size attribute is multiplied by 0.1, so 520 employees is a bubble 52 pixels wide."
            lines={europe({ autosize: false, sizeref: 10 })}
            patch={{ showLegend: false }}
        />
    )
};
