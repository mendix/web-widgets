import { Demo } from "../../Demo";

const enumeration = { optionsSourceType: "enumeration" } as const;

export default {
    "Nothing chosen": () => (
        <Demo label="Priority" hint="Choosing an option unticks the other." overrides={enumeration} />
    ),
    "One chosen": () => (
        <Demo
            label="Priority"
            hint="An enumeration shows one radio button per value."
            overrides={enumeration}
            setup={{ priority: "medium" }}
        />
    ),
    "From a reference": () => (
        <Demo
            label="Country"
            hint="A reference to another entity shows one radio button per object."
            setup={{ selected: ["NL"] }}
        />
    )
};
