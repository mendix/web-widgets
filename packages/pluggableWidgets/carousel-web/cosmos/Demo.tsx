import { ReactElement, ReactNode, RefObject, useEffect, useRef, useState } from "react";
import { CarouselOptions, LogEntry, useCarousel } from "./useCarousel";
import { Carousel } from "../src/Carousel";

interface Reading {
    shown: string[];
    dots: string[];
    activeDot: number;
    previous: string;
    next: string;
}

function buttonState(root: HTMLElement, selector: string): string {
    const button = root.querySelector(selector);
    if (!button) {
        return "none";
    }
    if (button.classList.contains("swiper-button-lock")) {
        return "hidden";
    }
    return button.classList.contains("swiper-button-disabled") ? "disabled" : "enabled";
}

/** What the widget shows right now, read from the page the way a screen reader or a person would. */
function read(root: HTMLElement): Reading {
    const slides = Array.from(root.querySelectorAll<HTMLElement>(".swiper-slide:not(.swiper-slide-duplicate)"));
    const dots = Array.from(root.querySelectorAll<HTMLElement>(".swiper-pagination-bullet"));
    return {
        shown: slides
            .filter(slide => slide.getAttribute("aria-hidden") !== "true")
            .map(slide => slide.querySelector<HTMLElement>("[data-place]")?.dataset.place ?? ""),
        dots: dots.map(dot => dot.getAttribute("aria-label") ?? ""),
        activeDot: dots.findIndex(dot => dot.classList.contains("swiper-pagination-bullet-active")),
        previous: buttonState(root, ".swiper-button-prev"),
        next: buttonState(root, ".swiper-button-next")
    };
}

function useReading(host: RefObject<HTMLElement | null>): Reading | undefined {
    const [reading, setReading] = useState<Reading>();
    useEffect(() => {
        const timer = setInterval(() => {
            const next = host.current ? read(host.current) : undefined;
            setReading(current => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
        }, 250);
        return () => clearInterval(timer);
    }, [host]);
    return reading;
}

export function Hint({ children }: { children: ReactNode }): ReactElement {
    return <p className="proto-idea">{children}</p>;
}

export function ActionLog({ log, hint }: { log: LogEntry[]; hint: string }): ReactElement {
    return (
        <div className="carousel-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>{hint}</p>
            )}
        </div>
    );
}

export function Readout({
    host,
    labels = false
}: {
    host: RefObject<HTMLElement | null>;
    /** Also lists the name the dots have for a screen reader. */
    labels?: boolean;
}): ReactElement {
    const reading = useReading(host);
    return (
        <div className="carousel-box" aria-live="off">
            <h4>What the page shows now</h4>
            {reading ? (
                <table>
                    <tbody>
                        <tr>
                            <th>Slides shown</th>
                            <td>{reading.shown.join(", ") || "none"}</td>
                        </tr>
                        <tr>
                            <th>Dots</th>
                            <td>
                                {reading.dots.length
                                    ? `${reading.dots.length}, the ${reading.activeDot + 1}${ordinal(reading.activeDot + 1)} is active`
                                    : "none"}
                            </td>
                        </tr>
                        <tr>
                            <th>Previous and next</th>
                            <td>
                                {reading.previous} and {reading.next}
                            </td>
                        </tr>
                        {labels && (
                            <tr>
                                <th>Dot names for a screen reader</th>
                                <td>{reading.dots.join(", ") || "none"}</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            ) : (
                <p>Reading the page…</p>
            )}
        </div>
    );
}

function ordinal(n: number): string {
    const rest = n % 100;
    if (rest >= 11 && rest <= 13) {
        return "th";
    }
    return ["th", "st", "nd", "rd"][n % 10 > 3 ? 0 : n % 10] ?? "th";
}

/** One real widget with the options a page passes, a hint above it and a readout of what it shows below. */
export function Demo({
    hint,
    readout = true,
    labels = false,
    showLog = false,
    logHint = "Nothing yet. Click a slide.",
    children,
    ...options
}: CarouselOptions & {
    hint?: ReactNode;
    readout?: boolean;
    labels?: boolean;
    showLog?: boolean;
    logHint?: string;
    children?: ReactNode;
}): ReactElement {
    const { props, log } = useCarousel(options);
    const hostRef = useRef<HTMLDivElement>(null);
    return (
        <div className="carousel-demo">
            {hint && <Hint>{hint}</Hint>}
            <div className="carousel-frame" ref={hostRef}>
                <Carousel {...props} />
            </div>
            {children}
            {readout && <Readout host={hostRef} labels={labels} />}
            {showLog && <ActionLog log={log} hint={logHint} />}
        </div>
    );
}
