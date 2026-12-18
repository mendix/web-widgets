import { ReactElement, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { Common, dateTimePickerPaneTitle, dateTimePickerTabs, defaultCommon } from "../dateTimePickerPane";
import {
    ActionLog,
    PickerField,
    PickerSettings,
    sampleDate,
    sampleEndDate,
    useDateTimePicker
} from "../useDateTimePicker";

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<{ pane: PickerSettings; common: Common }>({
        pane: {},
        common: defaultCommon
    });
    const [applied, setApplied] = useState(settings);
    const { props, log } = useDateTimePicker(applied.pane, {
        start: sampleDate,
        end: sampleEndDate,
        readOnly: applied.common.editability === "never"
    });
    const paneTabs = (state: typeof settings): ReturnType<typeof dateTimePickerTabs> =>
        dateTimePickerTabs({ ...props, ...state.pane }, state.common, (key, value) => {
            const next =
                key === "label" || key === "editability"
                    ? { ...state, common: { ...state.common, [key]: value } }
                    : {
                          ...state,
                          pane: {
                              ...state.pane,
                              [key]: key === "placeholder" ? dynamic.available(String(value)) : value
                          }
                      };
            setSettings(next);
            if (errorsIn(dateTimePickerTabs({ ...props, ...next.pane }, next.common)).length === 0) {
                setApplied(next);
            }
        });
    return (
        <StudioPro title={dateTimePickerPaneTitle} tabs={paneTabs(settings)} defaultOpen>
            <div className="dtp-demo">
                <p className="proto-idea">
                    <strong>What the Date and time picker is for.</strong> It lets people choose a date, a time, a date
                    and time, or a range of two dates, from a calendar or by typing. A Mendix developer binds it to a
                    date attribute (and a second one for a range), picks the type and the format, and can run an action
                    when the date changes. It suits due dates, appointments and reporting periods.
                </p>
                <PickerField
                    key={JSON.stringify({ pane: applied.pane, common: applied.common })}
                    props={props}
                    label={applied.common.label}
                />
                <ActionLog log={log} />
            </div>
        </StudioPro>
    );
}
