import { ReactElement, useMemo, useState } from "react";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { Accordion } from "../../src/Accordion";
import { accordionPaneTitle, accordionTabs, defaultSettings, PaneSettings, Start } from "../accordionPane";
import { shopGroups, withStart } from "../Demo";
import { useAccordion } from "../useAccordion";

const headers = shopGroups.map(group => group.header);

function Widget({ settings }: { settings: PaneSettings }): ReactElement {
    const groups = useMemo(() => withStart(shopGroups, settings.starts), [settings.starts]);
    const { props } = useAccordion(groups, settings);
    return <Accordion {...props} />;
}

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<PaneSettings>(defaultSettings);
    const [applied, setApplied] = useState(settings);
    const tabs = accordionTabs(settings, headers, (key, value) => {
        const next: PaneSettings = key.startsWith("start")
            ? {
                  ...settings,
                  starts: settings.starts.map((start, index) => (key === `start${index}` ? (value as Start) : start))
              }
            : { ...settings, [key]: value };
        setSettings(next);
        if (errorsIn(accordionTabs(next, headers)).length === 0) {
            setApplied(next);
        }
    });
    return (
        <StudioPro title={accordionPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Accordion is for.</strong> It stacks sections of content under headers that open and
                close, so a long page stays short. A Mendix developer adds a group for each section, writes its header
                as text or with widgets, and puts any widgets in its content. It suits FAQs, forms in steps and details
                a person only sometimes needs. The developer chooses whether one group or several can be open together,
                and which start open.
            </p>
            <div className="accordion-demo">
                {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
                <Widget key={JSON.stringify(applied)} settings={applied} />
            </div>
        </StudioPro>
    );
}
