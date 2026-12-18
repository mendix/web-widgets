import { ReactElement, ReactNode } from "react";
import "../../gallery-web/cosmos/prototype.css";
import "./accordion.css";

export default function Canvas({ children }: { children: ReactNode }): ReactElement {
    return <div className="proto-canvas">{children}</div>;
}
