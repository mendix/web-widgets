import { Demo, Note } from "../../Demo";

export default {
    "No grid": () => (
        <Demo>
            <Note>Show background grid: No. This is the default.</Note>
        </Demo>
    ),
    "Grid with the default cells": () => (
        <Demo settings={{ showGrid: true }}>
            <Note>Show background grid: Yes, with cells of 50 by 50 pixels.</Note>
        </Demo>
    ),
    "Small blue cells": () => (
        <Demo
            settings={{
                showGrid: true,
                gridBorderColor: "#7aa7e8",
                gridCellWidth: 25,
                gridCellHeight: 25
            }}
        >
            <Note>Cells of 25 by 25 pixels, with a blue line.</Note>
        </Demo>
    ),
    "Thick lines": () => (
        <Demo settings={{ showGrid: true, gridBorderWidth: 3, gridCellWidth: 80, gridCellHeight: 80 }}>
            <Note>Line width 3 pixels, cells of 80 by 80 pixels.</Note>
        </Demo>
    ),
    "Read-only hides the grid": () => (
        <Demo readOnly settings={{ showGrid: true }}>
            <Note>Show background grid is Yes, but the image attribute is read-only, so the grid is not drawn.</Note>
        </Demo>
    )
};
