import { SortDemo } from "../../SortDemo";

export default {
    "Ascending, by price": () => <SortDemo steps={[{ choose: "Price" }]} />,
    "Descending, by price": () => <SortDemo steps={[{ choose: "Price", flip: 1 }]} />,
    "Back to ascending": () => <SortDemo steps={[{ choose: "Price", flip: 2 }]} />,
    "Descending before choosing": () => <SortDemo steps={[{ flip: 1 }, { choose: "Name" }]} />
};
