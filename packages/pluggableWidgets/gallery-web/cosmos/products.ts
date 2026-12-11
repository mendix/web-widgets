export type Category = "Chairs" | "Tables" | "Lamps" | "Sofas" | "Storage";

export interface Product {
    id: string;
    name: string;
    category: Category;
    price: number;
    rating: number;
    inStock: boolean;
    color: string;
}

const names: Record<Category, string[]> = {
    Chairs: ["Oslo", "Bergen", "Lund", "Malmo", "Aarhus", "Turku", "Espoo", "Odense"],
    Tables: ["Fjord", "Delta", "Atlas", "Mesa", "Plank", "Arc"],
    Lamps: ["Halo", "Beam", "Glow", "Dusk", "Ember", "Lumen", "Nova"],
    Sofas: ["Cloud", "Dune", "Harbor", "Meadow", "Loft"],
    Storage: ["Crate", "Vault", "Nook", "Shelf", "Cabin", "Ledger"]
};

const colors: Record<Category, string> = {
    Chairs: "#d7e3fc",
    Tables: "#ffe5d9",
    Lamps: "#fff1c1",
    Sofas: "#d8f3dc",
    Storage: "#e9d8fd"
};

// Deterministic, so screenshots and reviews see the same catalogue.
export const products: Product[] = Object.entries(names).flatMap(([category, list], c) =>
    list.map((name, i) => ({
        id: `${category}-${i}`,
        name: `${name} ${category.replace(/s$/, "").toLowerCase()}`,
        category: category as Category,
        price: 49 + ((i * 37 + c * 53) % 12) * 25,
        rating: 3 + ((i + c) % 5) * 0.5,
        inStock: (i + c) % 4 !== 0,
        color: colors[category as Category]
    }))
);

export const categories = Object.keys(names) as Category[];

// How the filter widgets' attributes read a product, by attribute id.
export const fields: Record<string, (p: Product) => unknown> = {
    name: p => p.name,
    category: p => p.category,
    price: p => p.price,
    inStock: p => p.inStock
};
