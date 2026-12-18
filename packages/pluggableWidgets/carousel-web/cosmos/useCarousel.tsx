import type { ActionValue, ObjectItem, ValueStatus } from "mendix";
import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { useInMemoryDatasource } from "@mendix/component-tests/cosmos";
import { listWidget } from "@mendix/widget-plugin-test-utils";
import type { CarouselContainerProps } from "../typings/CarouselProps";

export interface Place {
    id: string;
    name: string;
    text: string;
    color: string;
}

/** Slides a designer would recognise: places a travel site might feature. */
export const places: Place[] = [
    { id: "lisbon", name: "Lisbon", text: "Tiled hills and yellow trams", color: "#3b4a8c" },
    { id: "porto", name: "Porto", text: "Bridges over the river", color: "#8c3b5f" },
    { id: "faro", name: "Faro", text: "Lagoons and white beaches", color: "#2f7d6d" },
    { id: "madeira", name: "Madeira", text: "Levada walks above the clouds", color: "#a86a1e" },
    { id: "azores", name: "Azores", text: "Crater lakes and green cliffs", color: "#4b6fa8" },
    { id: "coimbra", name: "Coimbra", text: "An old university on a hill", color: "#6a4ba8" }
];

export interface LogEntry {
    id: number;
    text: string;
}

export interface CarouselSettings {
    showPagination?: boolean;
    navigation?: boolean;
    autoplay?: boolean;
    delay?: number;
    loop?: boolean;
    slidesPerView?: number;
    slidesPerGroup?: number;
    animation?: boolean;
}

export interface CarouselOptions extends CarouselSettings {
    rows?: Place[];
    status?: "available" | "loading" | "unavailable";
    /** Gives the widget an "On click action" that writes to the log. */
    action?: boolean;
    className?: string;
    render?: (place: Place) => ReactNode;
}

export function Slide({ place }: { place: Place }): ReactNode {
    return (
        <div className="carousel-slide" style={{ background: place.color }} data-place={place.name}>
            <strong>{place.name}</strong>
            <span>{place.text}</span>
        </div>
    );
}

const defaultSlide = (place: Place): ReactNode => <Slide place={place} />;

/** The widget's props, with the sample places as its data source and a slide for each one. */
export function useCarousel({
    rows = places,
    status = "available",
    action = false,
    className = "",
    render = defaultSlide,
    ...settings
}: CarouselOptions = {}): { props: CarouselContainerProps; log: LogEntry[] } {
    const { datasource, rowOf } = useInMemoryDatasource(rows, {
        key: (place: Place) => place.id,
        // The mock `mendix` module has plain strings for the statuses; the types name them in an enum.
        status: status as ValueStatus
    });
    // The Carousel never asks for a page size, so the list has to hand over all its items by itself, as a Mendix
    // list does. Until it has, the data source reports that it is loading.
    useEffect(() => {
        datasource.setLimit(undefined);
    }, [datasource]);
    const dataSource = useMemo(
        () =>
            datasource.limit === undefined
                ? datasource
                : { ...datasource, status: "loading" as ValueStatus, items: undefined },
        [datasource]
    );
    const content = useMemo(() => listWidget((item: ObjectItem) => render(rowOf(item))), [rowOf, render]);
    const [log, setLog] = useState<LogEntry[]>([]);
    const execute = useCallback(
        () => setLog(entries => [...entries, { id: entries.length + 1, text: "The widget ran the On click action" }]),
        []
    );
    const onClickAction = useMemo(
        () => (action ? ({ canExecute: true, isExecuting: false, execute } as unknown as ActionValue) : undefined),
        [action, execute]
    );
    const props: CarouselContainerProps = {
        name: "carousel1",
        class: className,
        dataSource,
        content,
        showPagination: settings.showPagination ?? true,
        navigation: settings.navigation ?? true,
        autoplay: settings.autoplay ?? false,
        delay: settings.delay ?? 1000,
        loop: settings.loop ?? true,
        slidesPerView: settings.slidesPerView ?? 1,
        slidesPerGroup: settings.slidesPerGroup ?? 1,
        animation: settings.animation ?? true,
        onClickAction
    };
    return { props, log };
}
