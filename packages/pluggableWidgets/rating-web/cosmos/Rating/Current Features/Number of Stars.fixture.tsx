import { Demo } from "../../Demo";

export default {
    "3 stars": () => <Demo maximumStars={3} value={2} />,
    "5 stars, the default": () => <Demo value={3} />,
    "10 stars": () => <Demo maximumStars={10} value={7} />
};
