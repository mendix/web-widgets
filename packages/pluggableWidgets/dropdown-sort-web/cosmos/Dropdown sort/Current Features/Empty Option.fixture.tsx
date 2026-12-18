import { SortDemo } from "../../SortDemo";

export default {
    "Default caption": () => <SortDemo texts={{}} open />,
    "Custom caption": () => <SortDemo texts={{ emptyOptionCaption: "No sorting" }} open />,
    "Back to the original order": () => (
        <SortDemo
            texts={{ emptyOptionCaption: "No sorting" }}
            steps={[{ choose: "Price" }, { choose: "No sorting" }]}
        />
    )
};
