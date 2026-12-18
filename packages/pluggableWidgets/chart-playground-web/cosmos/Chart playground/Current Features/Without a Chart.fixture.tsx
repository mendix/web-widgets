import { ReactElement } from "react";
import { ChartPlayground } from "../../../src/ChartPlayground";

export default function WithoutAChart(): ReactElement {
    return (
        <div className="proto-pg">
            <p className="proto-idea">
                The widget only works inside the playground slot of a chart. Placed anywhere else it shows an error
                instead of the Toggle Editor button.
            </p>
            <ChartPlayground />
        </div>
    );
}
