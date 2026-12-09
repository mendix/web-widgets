import type { ListValue, ObjectItem } from "mendix";

export { useFixtureInput, useFixtureSelect, Viewport } from "react-cosmos/client";

export interface InMemoryDatasourceOptions<Row> {
    /** A stable, unique key per row. The row's ObjectItem has the id `obj_<key>`. */
    key: (row: Row) => string;
    /** How to read each attribute (by its id) from a row, for filtering and sorting. */
    fields?: Record<string, (row: Row) => unknown>;
    status?: ListValue["status"];
}

export function useInMemoryDatasource<Row>(
    rows: Row[],
    options: InMemoryDatasourceOptions<Row>
): { datasource: ListValue; rowOf: (item: ObjectItem) => Row };

export function evaluate(expression: unknown, row: unknown, fields: Record<string, (row: any) => unknown>): unknown;
