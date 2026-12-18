import { Demo } from "../../Demo";

export default {
    Horizontal: () => <Demo overrides={{ orientation: "horizontal" }} />,
    "Vertical, height in pixels": () => (
        <Demo
            overrides={{ orientation: "vertical", heightUnit: "pixels", height: 240, noOfMarkers: 4 }}
            boxStyle={{ paddingLeft: 24 }}
        />
    ),
    "Vertical, height in percent of the parent": () => (
        <Demo
            overrides={{ orientation: "vertical", heightUnit: "percentage", height: 100, noOfMarkers: 4 }}
            boxStyle={{ height: 260, paddingLeft: 24 }}
        />
    )
};
