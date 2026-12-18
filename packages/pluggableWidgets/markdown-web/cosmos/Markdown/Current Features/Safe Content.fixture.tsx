import { Demo } from "../../Demo";

export default {
    "HTML tags": () => (
        <Demo
            hint="HTML in the text is not run. The tags are shown as plain text."
            markdown={'<b>bold tag</b> and <img src="x" onerror="alert(1)"> and <div>a block</div>'}
        />
    ),
    "Script tag": () => (
        <Demo
            hint="A script tag is shown as text, and nothing runs."
            markdown={'<script>alert("hello")</script>\n\nText after the script.'}
        />
    ),
    "Unsafe links": () => (
        <Demo
            hint="Links with an unsafe address (javascript, vbscript, file, data) are not made into links. The safe one is."
            markdown={[
                "[javascript link](javascript:alert(1))",
                "",
                "[vbscript link](vbscript:msgbox(1))",
                "",
                "[file link](file:///etc/passwd)",
                "",
                "[data link](data:text/html;base64,PHNjcmlwdD4=)",
                "",
                "[safe link](https://www.mendix.com)"
            ].join("\n")}
        />
    )
};
