import { Demo } from "../../Demo";

export default {
    Text: () => <Demo value="In review" className="label-info" hint="The text of the Value property." />,
    Number: () => <Demo value="12" className="label-primary" hint="A count, for example the number of open tasks." />,
    "Long text": () => (
        <Demo
            value="Waiting for approval from the finance department"
            className="label-warning"
            hint="A long text stays on one line and the pill grows with it."
        />
    ),
    "Empty text": () => (
        <Demo
            type="badge"
            value=""
            className="label-danger"
            hint="An empty value shows a small empty pill, as a marker."
        />
    ),
    "Empty label": () => (
        <Demo type="label" value="" className="label-danger" hint="An empty label shows a small empty bar." />
    ),
    Loading: () => (
        <Demo
            status="loading"
            className="label-info"
            hint="While the value loads, the widget shows the same small empty shape, without text."
        />
    ),
    Unavailable: () => (
        <Demo
            status="unavailable"
            className="label-info"
            hint="When the value is unavailable, the widget shows the same small empty shape, without text."
        />
    )
};
