import { chartProps, Demo, tickets } from "../../heatmap";

export default {
    "No scale bar": () => (
        <Demo
            hint="Show scale is off: the chart has no color bar next to the grid."
            props={() => chartProps(tickets, { sorted: true }, { showScale: false })}
        />
    ),
    "Scale bar": () => (
        <Demo
            hint="Show scale is on: a color bar next to the grid shows which color stands for which number."
            props={() => chartProps(tickets, { sorted: true }, { showScale: true })}
        />
    ),
    "Values in the cells": () => (
        <Demo
            hint="Show values is on: each cell shows its number."
            props={() => chartProps(tickets, { sorted: true }, { showScale: true, showValues: true })}
        />
    ),
    "Color of the values": () => (
        <Demo
            hint="The font value color sets the color of the numbers in the cells: white here, which reads well on the dark cells."
            props={() =>
                chartProps(tickets, { sorted: true }, { showScale: true, showValues: true, valuesColor: "#ffffff" })
            }
        />
    ),
    "Smooth colors": () => (
        <Demo
            hint="Smooth color is on: the colors blend between the cells instead of showing sharp squares."
            props={() => chartProps(tickets, { sorted: true }, { showScale: true, smoothColor: true })}
        />
    )
};
