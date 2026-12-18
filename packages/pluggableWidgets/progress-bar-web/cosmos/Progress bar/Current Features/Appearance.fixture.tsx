import { Demo } from "../../Demo";

const values = { current: 60, min: 0, max: 100 };

export default {
    Default: () => (
        <Demo
            showLabel
            labelType="percentage"
            values={values}
            hint="Without a design class the bar is the medium size in the primary colour: a track 16 pixels high."
        />
    ),
    Success: () => (
        <Demo
            showLabel
            labelType="percentage"
            className="progress-bar-success"
            values={values}
            hint="The developer adds the Atlas class progress-bar-success to the Class property, and the bar turns green."
        />
    ),
    Warning: () => (
        <Demo
            showLabel
            labelType="percentage"
            className="progress-bar-warning"
            values={values}
            hint="The Atlas class progress-bar-warning turns the bar amber."
        />
    ),
    Danger: () => (
        <Demo
            showLabel
            labelType="percentage"
            className="progress-bar-danger"
            values={values}
            hint="The Atlas class progress-bar-danger turns the bar red."
        />
    ),
    Small: () => (
        <Demo
            showLabel
            labelType="percentage"
            className="progress-bar-small"
            values={values}
            hint="The Atlas class progress-bar-small makes the track 8 pixels high and hides the label text. A text label stays available as the bar's title."
        />
    ),
    Large: () => (
        <Demo
            showLabel
            labelType="percentage"
            className="progress-bar-large"
            values={values}
            hint="The Atlas class progress-bar-large makes the track 24 pixels high, with a larger label."
        />
    )
};
