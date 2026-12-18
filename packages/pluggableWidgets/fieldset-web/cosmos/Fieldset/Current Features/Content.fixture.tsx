import { ReactElement } from "react";
import Fieldset from "../../../src/Fieldset";
import { ContactFields, Demo, Field } from "../../Demo";
import { fieldsetProps } from "../../useFieldset";

function Nested(): ReactElement {
    return (
        <>
            <Fieldset {...fieldsetProps({ name: "billing", legend: "Billing address", content: <AddressBlock /> })} />
            <Fieldset {...fieldsetProps({ name: "contact", legend: "Contact", content: <ContactFields /> })} />
        </>
    );
}

function AddressBlock(): ReactElement {
    return (
        <>
            <Field label="Street" defaultValue="Rotterdam Weg 12" />
            <Field label="City" defaultValue="Rotterdam" />
        </>
    );
}

export default {
    "Form fields": () => (
        <Demo legend="Contact" hint="The content area takes any widgets. Here it holds an email and a phone input.">
            <ContactFields />
        </Demo>
    ),
    "Fieldsets inside a fieldset": () => (
        <Demo legend="Customer" hint="Fieldsets can sit inside each other, and each one is announced as its own group.">
            <Nested />
        </Demo>
    ),
    "Any widget": () => (
        <Demo legend="Order summary" hint="The content is not limited to inputs: text, lists and buttons work too.">
            <p>Two items, shipped to the address above.</p>
            <ul>
                <li>Desk lamp</li>
                <li>Office chair</li>
            </ul>
            <button type="button" className="btn btn-primary">
                Place order
            </button>
        </Demo>
    ),
    "Empty content": () => (
        <Demo legend="Nothing here yet" hint="With no content the group shows only its legend.">
            {null}
        </Demo>
    )
};
