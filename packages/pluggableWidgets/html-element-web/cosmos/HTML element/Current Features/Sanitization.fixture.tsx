import { Demo } from "../../Demo";

const unsafe =
    '<p>Safe text</p><script>window.__heScript = 1</script><img src="x" onerror="window.__heError = 1">' +
    '<a href="javascript:window.__heLink = 1" target="_blank">Unsafe link</a>';

export default {
    Default: () => (
        <Demo
            showMarkup
            mode="innerHTML"
            html={unsafe}
            hint="Without a configuration the HTML is cleaned before it is shown: the script, the onerror attribute, the javascript: address and the target are removed."
        />
    ),
    "Allow only some tags": () => (
        <Demo
            showMarkup
            mode="innerHTML"
            html="<p>Hello <b>bold</b> <i>italic</i> <u>underline</u></p>"
            sanitization='{"ALLOWED_TAGS": ["b", "i"]}'
            hint='The configuration {"ALLOWED_TAGS": ["b", "i"]} keeps only those tags. The other tags are removed, and their text stays.'
        />
    ),
    "Forbid an attribute": () => (
        <Demo
            showMarkup
            mode="innerHTML"
            html='<p style="color: rgb(190, 40, 40)">Not red</p><p data-info="kept">Data attribute</p>'
            sanitization='{"FORBID_ATTR": ["style"]}'
            hint='The configuration {"FORBID_ATTR": ["style"]} removes the style attribute from all HTML.'
        />
    ),
    "Allow an extra attribute": () => (
        <Demo
            showMarkup
            mode="innerHTML"
            html='<a href="https://docs.mendix.com/" target="_blank" rel="noopener noreferrer">Documentation</a>'
            sanitization='{"ADD_ATTR": ["target"]}'
            hint='The configuration {"ADD_ATTR": ["target"]} keeps the target attribute, which the default cleaning removes.'
        />
    )
};
