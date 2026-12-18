import { ReactElement, ReactNode } from "react";

export function Page({ hint, children }: { hint: ReactNode; children: ReactNode }): ReactElement {
    return (
        <div>
            <p className="proto-idea">{hint}</p>
            {children}
        </div>
    );
}
