import { Demo } from "../../Demo";

export default {
    "Inline links": () => (
        <Demo
            hint="A link has its text in square brackets and its address in round brackets, with an optional title."
            markdown={
                'Read the [Mendix site](https://www.mendix.com) or the [documentation](https://docs.mendix.com "Mendix documentation").'
            }
        />
    ),
    "Reference links": () => (
        <Demo
            hint="The address can be defined once, further down, and used by name."
            markdown={[
                "Open the [docs][d] or the [forum][f].",
                "",
                "[d]: https://docs.mendix.com",
                "[f]: https://forum.mendix.com"
            ].join("\n")}
        />
    ),
    "Automatic links": () => (
        <Demo
            hint="Addresses that start with https:// and email addresses become links by themselves. An address without https://, such as www.mendix.com, stays text."
            markdown="Visit https://www.mendix.com, www.mendix.com or write to ana@example.com."
        />
    )
};
