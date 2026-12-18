import { Demo } from "../../Demo";
import { palette } from "../../useColorPicker";

const brand = palette("hex");

export default {
    "Sketch, with brand colours": () => <Demo type="sketch" defaultColors={brand} />,
    "Block, with brand colours": () => <Demo type="block" defaultColors={brand} />,
    "Circle, with brand colours": () => <Demo type="circle" defaultColors={brand} />,
    "Compact, with brand colours": () => <Demo type="compact" defaultColors={brand} />,
    "Twitter, with brand colours": () => <Demo type="twitter" defaultColors={brand} />,
    "Compact, RGB colours": () => <Demo type="compact" format="rgb" defaultColors={palette("rgb")} />,
    "Circle, without default colours": () => <Demo type="circle" />
};
