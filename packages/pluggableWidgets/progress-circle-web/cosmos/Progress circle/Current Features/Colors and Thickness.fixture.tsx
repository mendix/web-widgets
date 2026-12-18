import { Circle, Row } from "../../Demo";

export default {
    Colors: () => (
        <Row>
            <Circle staticCurrentValue={65} caption="Primary (the default)" />
            <Circle staticCurrentValue={65} class="widget-progress-circle-success" caption="Success" />
            <Circle staticCurrentValue={65} class="widget-progress-circle-warning" caption="Warning" />
            <Circle staticCurrentValue={65} class="widget-progress-circle-danger" caption="Danger" />
        </Row>
    ),
    Thickness: () => (
        <Row>
            <Circle staticCurrentValue={65} class="widget-progress-circle-thickness-small" caption="Small" />
            <Circle staticCurrentValue={65} caption="Medium (the default)" />
            <Circle staticCurrentValue={65} class="widget-progress-circle-thickness-large" caption="Large" />
        </Row>
    )
};
