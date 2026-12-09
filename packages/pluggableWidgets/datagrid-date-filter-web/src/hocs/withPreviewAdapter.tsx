import { ReactElement, useMemo } from "react";
import { SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { DatagridDateFilterPreviewProps, Translations } from "../../typings/DatagridDateFilterProps";
import { FilterComponent } from "../components/FilterComponent";
import { dateFilterTypeOptions } from "../helpers/filter-type-options";
import { dateFilterTextDefaults } from "../system-texts.defaults";

const texts = new SystemTextsService<Translations>({ props: {} }, dateFilterTextDefaults);

type PreviewAdapter = (props: DatagridDateFilterPreviewProps) => ReactElement;

export function withPreviewAdapter(Component: FilterComponent): PreviewAdapter {
    return function PreviewAdapter(props) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        const key = useMemo(() => Math.random(), [props.adjustable, props.defaultFilter]);

        return (
            <Component
                key={key}
                adjustable={props.adjustable}
                class={props.class}
                placeholder={texts.translate("placeholder")}
                style={props.styleObject}
                tabIndex={0}
                onChange={() => {}}
                onFilterChange={() => {}}
                expanded={false}
                filterFn={props.defaultFilter}
                filterFnList={dateFilterTypeOptions(key => texts.translate(key))}
                screenReaderButtonCaption={texts.translate("screenReaderButtonCaption")}
                screenReaderCalendarCaption={texts.translate("screenReaderCalendarCaption")}
                screenReaderInputCaption={texts.translate("screenReaderInputCaption")}
            />
        );
    };
}
