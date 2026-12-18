import { Demo } from "../../pieChart";

export default {
    "Legend shown": () => <Demo hint="Show legend is on: one entry for each slice." options={{ colors: true }} />,
    "Legend hidden": () => <Demo hint="Show legend is off." options={{ colors: true }} patch={{ showLegend: false }} />
};
