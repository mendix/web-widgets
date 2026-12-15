import { ReactElement, useMemo } from "react";
import { DatagridDateFilterPreviewProps } from "../../typings/DatagridDateFilterProps";
import { FilterComponent } from "../components/FilterComponent";
import { TextsService } from "../services/Texts.service";

const texts = new TextsService({ props: {} });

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
                placeholder={texts.placeholder}
                style={props.styleObject}
                tabIndex={0}
                onChange={() => {}}
                onFilterChange={() => {}}
                expanded={false}
                filterFn={props.defaultFilter}
                filterFnList={texts.filterTypeOptions}
                screenReaderButtonCaption={texts.screenReaderButtonCaption}
                screenReaderCalendarCaption={texts.screenReaderCalendarCaption}
                screenReaderInputCaption={texts.screenReaderInputCaption}
            />
        );
    };
}
