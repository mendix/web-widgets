import { Demo } from "../../pieChart";

export default {
    "Pie, hole radius 0": () => (
        <Demo
            hint="With a hole radius of 0 the slices fill the circle: a pie. Each slice is labeled with its share of the total."
            options={{ colors: true }}
        />
    ),
    "Doughnut, hole radius 40": () => (
        <Demo
            hint="A hole radius of 40 leaves a hole that is 40% of the chart's radius, so the slices make a ring."
            options={{ colors: true }}
            patch={{ holeRadius: 40 }}
        />
    ),
    "Doughnut, hole radius 70": () => (
        <Demo
            hint="A larger hole radius makes the ring thinner."
            options={{ colors: true }}
            patch={{ holeRadius: 70 }}
        />
    ),
    "Thin ring, hole radius 90": () => (
        <Demo
            hint="A hole radius of 90 leaves a thin ring: the hole is 90% of the chart's radius."
            options={{ colors: true }}
            patch={{ holeRadius: 90 }}
        />
    )
};
