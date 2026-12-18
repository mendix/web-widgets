import { ReactElement, ReactNode } from "react";

interface WidgetSummary {
    name: string;
    features: number;
    ideas: number;
}

function summarize(paths: string[]): WidgetSummary[] {
    const widgets = new Map<string, WidgetSummary>();
    for (const path of paths) {
        const [name, section, ...rest] = path.slice(2).split("/");
        if (!section) {
            continue;
        }
        const widget = widgets.get(name) ?? { name, features: 0, ideas: 0 };
        widget.features += section === "Current Features" ? 1 : 0;
        widget.ideas += section === "Experimentation" && rest.length > 1 ? 1 : 0;
        widgets.set(name, widget);
    }
    return [...widgets.values()];
}

const principles = [
    ["Live", "Every page runs the real widget code from the repository, so what you see here is what ships."],
    ["Interactive", "Change a property in the Studio Pro pane and the widget answers straight away."],
    ["Shared", "Designers and developers look at the same page instead of screenshots and long specs."],
    ["Ready to hand over", "Each idea lists the properties a developer would add, next to the widget it changes."]
];

const sections = [
    {
        title: "Overview",
        text: "The widget as it works today, with its Studio Pro properties beside it. Start here to learn what a widget can do.",
        open: "Gallery/Overview"
    },
    {
        title: "Current Features",
        text: "One page per feature that is already built. Use them to check the exact behavior before you design around it.",
        open: "Gallery/Current Features/Pagination"
    },
    {
        title: "Experimentation",
        text: "Design ideas for new features or improvements. These are prototypes to discuss, not behavior that exists yet.",
        open: "Gallery/Experimentation/Dynamic Filter for Gallery/Idea 01"
    }
];

const audiences = [
    {
        title: "For designers",
        points: [
            "Try an idea with real widget behavior, without waiting for a build.",
            "Put variants side by side and show them to developers in one link.",
            "Check how a widget reacts to its settings before you design around it."
        ]
    },
    {
        title: "For developers",
        points: [
            "See exactly what a widget does today, with the properties Studio Pro shows.",
            "Read the Proposal tab of an idea to see which properties it would add.",
            "Use the pages as a reference when you review or extend a widget."
        ]
    }
];

function openFixture(path: string): void {
    window.parent.postMessage({ type: "open-fixture", path }, "*");
}

function OpenButton({ path, children }: { path: string; children: ReactNode }): ReactElement {
    return (
        <button type="button" className="proto-about-open" onClick={() => openFixture(path)}>
            {children}
            <span aria-hidden> →</span>
        </button>
    );
}

export function About({ paths }: { paths: string[] }): ReactElement {
    const widgets = summarize(paths);
    const total = (key: "features" | "ideas"): number => widgets.reduce((sum, widget) => sum + widget[key], 0);
    return (
        <div className="proto-about">
            <header className="proto-about-hero">
                <p className="proto-about-eyebrow">Mendix Web Widgets</p>
                <h1>Welcome to the Widget Catalogue</h1>
                <p className="proto-about-lead">
                    A live website for the widgets Mendix owns, and a place that helps developers and designers move
                    fast. See every widget working in the browser, change its settings the way you would in Studio Pro,
                    and try new ideas before they are built.
                </p>
                <dl className="proto-about-stats">
                    <div>
                        <dt>Widgets</dt>
                        <dd>{widgets.length}</dd>
                    </div>
                    <div>
                        <dt>Live features</dt>
                        <dd>{total("features")}</dd>
                    </div>
                    <div>
                        <dt>Ideas to try</dt>
                        <dd>{total("ideas")}</dd>
                    </div>
                </dl>
            </header>

            <section>
                <h3>Key features and design principles</h3>
                <div className="proto-about-grid proto-about-grid-4">
                    {principles.map(([title, text], index) => (
                        <article className="proto-about-card" key={title}>
                            <span className="proto-about-badge" aria-hidden>
                                {String(index + 1).padStart(2, "0")}
                            </span>
                            <h4>{title}</h4>
                            <p>{text}</p>
                        </article>
                    ))}
                </div>
            </section>

            <section>
                <h3>How every widget is organized</h3>
                <p className="proto-about-intro">
                    Each widget in the sidebar has the same three parts, so you always know where to look.
                </p>
                <div className="proto-about-grid proto-about-grid-3">
                    {sections.map(section => (
                        <article className="proto-about-card" key={section.title}>
                            <h4>{section.title}</h4>
                            <p>{section.text}</p>
                            <OpenButton path={section.open}>See an example</OpenButton>
                        </article>
                    ))}
                </div>
            </section>

            <section>
                <h3>Who it is for</h3>
                <div className="proto-about-grid proto-about-grid-2">
                    {audiences.map(audience => (
                        <article className="proto-about-card" key={audience.title}>
                            <h4>{audience.title}</h4>
                            <ul>
                                {audience.points.map(point => (
                                    <li key={point}>{point}</li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </div>
            </section>

            <section>
                <h3>Widgets in the catalogue</h3>
                <div className="proto-about-grid proto-about-grid-3">
                    {widgets.map(widget => (
                        <article className="proto-about-card" key={widget.name}>
                            <h4>{widget.name}</h4>
                            <p>
                                {widget.features} live features · {widget.ideas} ideas to try
                            </p>
                            <OpenButton path={`${widget.name}/Overview`}>Open the overview</OpenButton>
                        </article>
                    ))}
                    <article className="proto-about-card proto-about-card-next">
                        <h4>More widgets</h4>
                        <p>
                            A new widget joins the same way: one folder with an Overview, its Current Features and its
                            Experimentation.
                        </p>
                    </article>
                </div>
            </section>
        </div>
    );
}
