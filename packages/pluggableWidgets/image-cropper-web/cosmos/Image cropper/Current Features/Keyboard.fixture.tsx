import { ReactElement } from "react";
import { Demo } from "../../Demo";

export default function Keyboard(): ReactElement {
    return (
        <>
            <p className="proto-idea">
                <strong>Keys.</strong> Tab to the crop box, then press the arrow keys to move it by 1 pixel, or hold
                Shift to move it by 10. The box and each of its handles are separate stops for Tab, and the box reads
                out "Use the arrow keys to move the crop selection area".
            </p>
            <p className="proto-idea">
                <strong>What gets saved.</strong> In this version of the widget the cropped picture is saved after a
                pointer drag. A move with the keyboard changes the box, but the Saved result stays as it was.
            </p>
            <Demo />
        </>
    );
}
