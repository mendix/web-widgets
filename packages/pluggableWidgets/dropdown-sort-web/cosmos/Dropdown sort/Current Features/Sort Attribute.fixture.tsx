import { SortDemo } from "../../SortDemo";

export default {
    "Menu open": () => <SortDemo open />,
    "Sorted by name": () => <SortDemo steps={[{ choose: "Name" }]} />,
    "Sorted by price": () => <SortDemo steps={[{ choose: "Price" }]} />,
    "Sorted by category": () => <SortDemo steps={[{ choose: "Category" }]} />,
    "Sorted by stock": () => <SortDemo steps={[{ choose: "In stock" }]} />
};
