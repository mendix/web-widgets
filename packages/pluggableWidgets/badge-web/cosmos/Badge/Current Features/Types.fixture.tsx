import { Demo } from "../../Demo";

export default {
    Badge: () => (
        <Demo type="badge" value="Approved" className="label-success" hint="The badge type is a rounded pill." />
    ),
    Label: () => (
        <Demo
            type="label"
            value="Approved"
            className="label-success"
            hint="The label type has smaller corners than the badge."
        />
    ),
    "Side by side": () => (
        <div className="badge-demo">
            <Demo type="badge" value="Approved" className="label-success" />
            <Demo type="label" value="Approved" className="label-success" />
        </div>
    )
};
