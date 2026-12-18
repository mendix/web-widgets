import { Demo } from "../../Demo";

export default {
    "Automatic size": () => (
        <Demo hint="Width and height are Auto, and Responsive is on: the picture fills the box up to its own width, and keeps its shape." />
    ),
    "Responsive off": () => (
        <Demo
            props={{ responsive: false }}
            hint="With Responsive off, the picture keeps its own size, even when that is wider than the box it sits in."
        />
    ),
    "Width in pixels": () => (
        <Demo
            props={{ widthUnit: "pixels", width: 240 }}
            hint="Width unit Pixels with a width of 240: the picture is 240 pixels wide, and the height follows from its shape."
        />
    ),
    "Width in percentage": () => (
        <Demo
            props={{ widthUnit: "percentage", width: 50 }}
            hint="Width unit Percentage with a width of 50: the picture is half as wide as the box it sits in."
        />
    ),
    "Height in pixels": () => (
        <Demo
            props={{ heightUnit: "pixels", height: 120 }}
            hint="Height unit Pixels with a height of 120: the picture is 120 pixels tall."
        />
    ),
    "Height in percentage": () => (
        <Demo
            parent={{ width: 360, height: 300 }}
            props={{ heightUnit: "percentage", height: 50 }}
            hint="Height unit Percentage with a height of 50: the picture is half as tall as the box it sits in. The box here is 300 pixels tall."
        />
    ),
    "Height in viewport": () => (
        <Demo
            props={{ heightUnit: "viewport", height: 20 }}
            hint="Height unit Viewport with a height of 20: the picture is 20% of the height of the window."
        />
    ),
    "Maximum height": () => (
        <Demo
            picture="large"
            props={{ maxHeightUnit: "pixels", maxHeight: 100 }}
            hint="With Height unit Auto, a Maximum height of 100 pixels keeps the picture from growing taller than that."
        />
    ),
    "Minimum height": () => (
        <Demo
            picture="small"
            props={{ responsive: false, minHeightUnit: "pixels", minHeight: 160 }}
            hint="With Height unit Auto, a Minimum height of 160 pixels makes a small picture at least that tall, and it keeps its shape."
        />
    )
};
