import { ReactElement, ReactNode } from "react";
import "../../gallery-web/cosmos/prototype.css";
import "./pie-doughnut-chart.css";

export default function Canvas({ children }: { children: ReactNode }): ReactElement {
    return <div className="proto-canvas">{children}</div>;
}
