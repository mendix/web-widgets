import { Demo, Note } from "../../Demo";

export default {
    "Default size": () => (
        <Demo sample="line">
            <Note>Width 100% of the field, height 250 pixels. These are the defaults.</Note>
        </Demo>
    ),
    "Fixed size in pixels": () => (
        <Demo
            sample="line"
            settings={{ widthUnit: "pixels", width: 400, heightUnit: "pixels", height: 180, minHeightUnit: "none" }}
        >
            <Note>Width 400 pixels, height 180 pixels.</Note>
        </Demo>
    ),
    "Half the width": () => (
        <Demo sample="line" settings={{ widthUnit: "percentage", width: 50 }}>
            <Note>Width 50% of the field, height 250 pixels.</Note>
        </Demo>
    ),
    "Height between a minimum and a maximum": () => (
        <Demo
            sample="line"
            settings={{
                heightUnit: "auto",
                minHeightUnit: "pixels",
                minHeight: 140,
                maxHeightUnit: "pixels",
                maxHeight: 200
            }}
        >
            <Note>Height Auto, with a minimum of 140 pixels and a maximum of 200 pixels.</Note>
        </Demo>
    )
};
