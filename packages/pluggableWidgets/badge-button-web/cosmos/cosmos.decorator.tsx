import { ReactElement, ReactNode } from "react";
import "../../gallery-web/cosmos/prototype.css";
import "./badge-button.css";

export default function Canvas({ children }: { children: ReactNode }): ReactElement {
    return <div className="proto-canvas">{children}</div>;
}
