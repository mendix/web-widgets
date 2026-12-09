import { ReactElement, ReactNode } from "react";
import "./prototype.css";

export default function Canvas({ children }: { children: ReactNode }): ReactElement {
    return <div className="proto-canvas">{children}</div>;
}
