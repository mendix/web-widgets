import { Demo, slices, type Slice } from "../../pieChart";

const withZero: Slice[] = [...slices, { id: "poufs", name: "Poufs", value: 0, order: 6, color: "#6c7180", note: "" }];

const oneLarge: Slice[] = [
    { id: "a", name: "Chairs", value: 960, order: 1, color: "#264ae5", note: "" },
    { id: "b", name: "Tables", value: 20, order: 2, color: "#ff8a00", note: "" },
    { id: "c", name: "Lamps", value: 10, order: 3, color: "#16aa16", note: "" },
    { id: "d", name: "Sofas", value: 10, order: 4, color: "#8a3ffc", note: "" }
];

const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
];
const twelve: Slice[] = months.map((name, index) => ({
    id: name,
    name,
    value: 10 + ((index * 7) % 13),
    order: index,
    color: "#264ae5",
    note: ""
}));

export default {
    "Five slices": () => (
        <Demo hint="One slice for each object of the list: the name comes from the name setting and the size from the value attribute. The label on a slice is its share of the total." />
    ),
    "A slice with value 0": () => (
        <Demo hint="Poufs has the value 0: it has an entry in the legend, but no visible slice." rows={withZero} />
    ),
    "One slice is nearly everything": () => (
        <Demo
            hint="Chairs is 960 of 1000, so it takes 96% of the circle and the other slices are thin."
            rows={oneLarge}
        />
    ),
    "Twelve slices": () => <Demo hint="Twelve objects make twelve slices and twelve legend entries." rows={twelve} />
};
