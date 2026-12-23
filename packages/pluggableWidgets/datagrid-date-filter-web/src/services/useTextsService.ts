import { useEffect } from "react";
import { GateProvider } from "@mendix/widget-plugin-mobx-kit/GateProvider";
import { useConst } from "@mendix/widget-plugin-mobx-kit/react/useConst";
import { TextsService } from "./Texts.service";
import { DatagridDateFilterContainerProps } from "../../typings/DatagridDateFilterProps";

/** Builds the texts service once per widget instance and keeps it on the latest `texts` prop. */
export function useTextsService(props: Pick<DatagridDateFilterContainerProps, "texts">): TextsService {
    const gp = useConst(() => new GateProvider(props));
    useEffect(() => gp.setProps(props));
    return useConst(() => new TextsService(gp.gate));
}
