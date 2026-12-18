import { Demo } from "../../Demo";

export default {
    Rectangle: () => (
        <Demo
            hint="The crop area is a rectangle, and the saved picture is a rectangle."
            overrides={{ cropShape: "rect" }}
        />
    ),
    Circle: () => (
        <Demo
            hint="The crop area is a circle. The saved picture keeps the circle and is transparent outside it: the checkered background of the saved result shows it."
            overrides={{ cropShape: "circle", aspectRatio: "square" }}
        />
    )
};
