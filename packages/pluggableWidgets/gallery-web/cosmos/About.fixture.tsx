import { ReactElement } from "react";
import { About } from "./About";

export default function AboutPage(): ReactElement {
    return <About paths={Object.keys(import.meta.glob("./**/*.fixture.tsx"))} />;
}
