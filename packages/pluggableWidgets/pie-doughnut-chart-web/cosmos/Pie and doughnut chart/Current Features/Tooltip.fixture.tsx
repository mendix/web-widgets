import { Demo } from "../../pieChart";

export default {
    "No tooltip text": () => (
        <Demo hint="Without a tooltip hover text setting, hovering a slice shows nothing." options={{ colors: true }} />
    ),
    "Tooltip hover text": () => (
        <Demo
            hint="The tooltip hover text expression gives the text shown when a slice is hovered."
            options={{ colors: true, tooltip: row => row.note }}
        />
    )
};
