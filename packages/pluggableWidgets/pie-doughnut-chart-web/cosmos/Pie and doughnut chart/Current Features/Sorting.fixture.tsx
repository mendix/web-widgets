import { Demo } from "../../pieChart";

export default {
    "Not sorted": () => <Demo hint="Without a sort attribute the slices come in the order of the list." />,
    "By order, ascending": () => (
        <Demo hint="Sorted on the order attribute, from the lowest." options={{ sort: "order" }} />
    ),
    "By order, descending": () => (
        <Demo
            hint="The same attribute with the sort order set to descending."
            options={{ sort: "order" }}
            patch={{ seriesSortOrder: "desc" }}
        />
    ),
    "By value, ascending": () => (
        <Demo hint="Sorted on the value, from the smallest slice." options={{ sort: "value" }} />
    ),
    "By name": () => <Demo hint="Sorted on the name, from A." options={{ sort: "name" }} />
};
