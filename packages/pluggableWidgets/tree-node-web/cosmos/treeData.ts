export interface Branch {
    id: string;
    title: string;
    children?: Branch[];
}

export interface FlatRow {
    id: string;
    title: string;
    parentId?: string;
}

/** A webshop's categories, three levels deep, with some end nodes. */
export const catalogue: Branch[] = [
    {
        id: "furniture",
        title: "Furniture",
        children: [
            {
                id: "chairs",
                title: "Chairs",
                children: [
                    { id: "office-chair", title: "Office chair" },
                    { id: "dining-chair", title: "Dining chair" },
                    { id: "stool", title: "Stool" }
                ]
            },
            {
                id: "tables",
                title: "Tables",
                children: [
                    { id: "desk", title: "Desk" },
                    { id: "dining-table", title: "Dining table" }
                ]
            },
            { id: "sofas", title: "Sofas" }
        ]
    },
    {
        id: "lighting",
        title: "Lighting",
        children: [
            { id: "lamps", title: "Lamps" },
            { id: "bulbs", title: "Bulbs" }
        ]
    },
    {
        id: "garden",
        title: "Garden",
        children: [
            { id: "tools", title: "Tools" },
            { id: "plants", title: "Plants" }
        ]
    },
    { id: "gift-cards", title: "Gift cards" }
];

export function flatten(branches: Branch[], parentId?: string): FlatRow[] {
    return branches.flatMap(branch => [
        { id: branch.id, title: branch.title, parentId },
        ...flatten(branch.children ?? [], branch.id)
    ]);
}

export function countChildren(branch: Branch): number {
    return branch.children?.length ?? 0;
}

export const catalogueRows = flatten(catalogue);
