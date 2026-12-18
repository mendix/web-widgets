import { Demo, Note } from "../../Demo";

export default {
    "Fountain pen": () => (
        <Demo sample="wave" settings={{ penType: "fountain" }}>
            <Note>Type: Fountain pen. The Color is black.</Note>
        </Demo>
    ),
    "Ball point pen": () => (
        <Demo sample="wave" settings={{ penType: "ballpoint" }}>
            <Note>Type: Ball point pen. The Color is black.</Note>
        </Demo>
    ),
    "Highlight marker": () => (
        <Demo sample="wave" settings={{ penType: "marker" }}>
            <Note>Type: Highlight marker. The Color is black.</Note>
        </Demo>
    ),
    "Custom color": () => (
        <Demo sample="wave" settings={{ penType: "ballpoint", penColor: "rgb(192, 57, 43)" }}>
            <Note>
                Type: Ball point pen. The Color is rgb(192, 57, 43). A name such as green or a hex code also works.
            </Note>
        </Demo>
    )
};
