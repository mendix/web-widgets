import { CSSProperties, ReactElement, ReactNode, RefObject, useEffect, useRef, useState } from "react";
import { ImageOptions, LogEntry, useImage } from "./useImage";
import { Image } from "../src/Image";

export function Hint({ children }: { children: ReactNode }): ReactElement {
    return <p className="proto-idea">{children}</p>;
}

/** Content to put on a background image, built here because the widget only holds what a developer places in it. */
export function SampleContent(): ReactElement {
    return (
        <div className="image-sample-content">
            <h4>Content on the image</h4>
            <p>The developer places widgets here, and the picture is the background.</p>
        </div>
    );
}

export function ActionLog({ log, hint }: { log: LogEntry[]; hint?: string }): ReactElement {
    return (
        <div className="image-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>{hint ?? "Nothing yet. Click the image."}</p>
            )}
        </div>
    );
}

type Fact = [name: string, value: string];

function size(element: Element): string {
    const { width, height } = element.getBoundingClientRect();
    return `${Math.round(width)} × ${Math.round(height)} px`;
}

/** What the widget drew inside `root`, read from the page. */
function readFacts(root: HTMLElement): Fact[] {
    const wrapper = root.querySelector<HTMLElement>(".mx-image-viewer");
    const facts: Fact[] = [];
    if (!wrapper) {
        facts.push(["Drawn as", "nothing: the widget put no element on the page"]);
    } else {
        const background = wrapper.classList.contains("mx-image-background");
        const content = background ? wrapper : wrapper.querySelector<HTMLElement>("img, span");
        if (content) {
            const tag = content.tagName.toLowerCase();
            facts.push([
                "Drawn as",
                background ? "a background (div)" : tag === "img" ? "a picture (img)" : "an icon (span)"
            ]);
            facts.push(["Role", content.getAttribute("role") ?? "none"]);
            facts.push(["Tab index", content.getAttribute("tabindex") ?? "none"]);
            if (tag === "img") {
                const image = content as HTMLImageElement;
                const src = image.getAttribute("src") ?? "";
                facts.push([
                    "Alternative text (alt)",
                    image.hasAttribute("alt") ? `"${image.alt}"` : "no alt attribute"
                ]);
                facts.push(["Address ends with", src.slice(-34)]);
                facts.push([
                    "Natural size",
                    image.complete && image.naturalWidth > 0
                        ? `${image.naturalWidth} × ${image.naturalHeight} px`
                        : image.complete
                          ? "the picture did not load"
                          : "still loading"
                ]);
                facts.push(["Class", image.className || "none"]);
            } else if (tag === "span") {
                facts.push(["Label for screen readers", content.getAttribute("aria-label") ?? "none"]);
                facts.push(["Class", content.className]);
            } else {
                facts.push(["Background image", content.style.backgroundImage ? "set" : "none"]);
            }
            facts.push(["Size on the page", size(content)]);
        }
        facts.push(["Wrapper class", wrapper.className]);
    }
    const lightbox = root.ownerDocument.querySelector(".mx-image-viewer-lightbox");
    facts.push([
        "Enlarged view",
        lightbox ? `open, picture ${size(lightbox.querySelector("img, span") ?? lightbox)}` : "closed"
    ]);
    return facts;
}

export function Inspector({ rootRef }: { rootRef: RefObject<HTMLElement | null> }): ReactElement {
    const [facts, setFacts] = useState<Fact[]>([]);
    useEffect(() => {
        const root = rootRef.current;
        if (!root) {
            return;
        }
        const update = (): void => {
            const next = readFacts(root);
            setFacts(previous => (JSON.stringify(previous) === JSON.stringify(next) ? previous : next));
        };
        update();
        const mutations = new MutationObserver(update);
        mutations.observe(root, { subtree: true, childList: true, attributes: true });
        // The enlarged view is added to the end of the body, outside the widget.
        mutations.observe(root.ownerDocument.body, { childList: true });
        const resizes = new ResizeObserver(update);
        resizes.observe(root);
        root.addEventListener("load", update, true);
        root.addEventListener("error", update, true);
        return () => {
            mutations.disconnect();
            resizes.disconnect();
            root.removeEventListener("load", update, true);
            root.removeEventListener("error", update, true);
        };
    }, [rootRef]);
    return (
        <dl className="image-facts" aria-label="What the widget drew">
            {facts.map(([name, value]) => (
                <div key={name}>
                    <dt>{name}</dt>
                    <dd>{value}</dd>
                </div>
            ))}
        </dl>
    );
}

/** Opens the enlarged view like a person would: it clicks the picture once it has loaded. */
function useOpenOnLoad(rootRef: RefObject<HTMLElement | null>, openOnLoad: boolean): void {
    useEffect(() => {
        if (!openOnLoad) {
            return;
        }
        let tries = 0;
        const timer = setInterval(() => {
            const target = rootRef.current?.querySelector<HTMLElement>(".mx-image-viewer img, .mx-image-viewer > span");
            const loaded =
                target && (!(target instanceof HTMLImageElement) || (target.complete && target.naturalWidth > 0));
            if (loaded) {
                target.click();
                clearInterval(timer);
            } else if (++tries > 60) {
                clearInterval(timer);
            }
        }, 100);
        return () => clearInterval(timer);
    }, [rootRef, openOnLoad]);
}

export interface DemoProps extends ImageOptions {
    hint?: ReactNode;
    /** The box the widget sits in. Percentages in the widget's size settings are relative to it. */
    parent?: CSSProperties;
    showLog?: boolean;
    inspect?: boolean;
    openOnLoad?: boolean;
    children?: ReactNode;
}

/** One real widget in a box, with the options a page passes. */
export function Demo({
    hint,
    parent = { width: 360 },
    showLog = false,
    inspect = true,
    openOnLoad = false,
    children,
    ...options
}: DemoProps): ReactElement {
    const { props, log } = useImage(options);
    const rootRef = useRef<HTMLDivElement>(null);
    useOpenOnLoad(rootRef, openOnLoad);
    return (
        <div className="image-demo">
            {hint && <Hint>{hint}</Hint>}
            <div ref={rootRef} className="image-parent" style={parent}>
                <Image {...props} />
            </div>
            {inspect && <Inspector rootRef={rootRef} />}
            {showLog && <ActionLog log={log} />}
            {children}
        </div>
    );
}
