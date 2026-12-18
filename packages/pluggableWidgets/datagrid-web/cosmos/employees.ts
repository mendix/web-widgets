export type Department = "Design" | "Engineering" | "Sales" | "Support" | "Finance";
export type Status = "Active" | "Remote" | "On leave";

export interface Employee {
    id: string;
    name: string;
    department: Department;
    city: string;
    salary: number;
    joined: Date;
    status: Status;
}

export const departments: Department[] = ["Design", "Engineering", "Sales", "Support", "Finance"];

const first = ["Ana", "Bruno", "Chloe", "Dario", "Elif", "Farid", "Greta", "Hugo", "Ines", "Jonas", "Kira", "Luca"];
const last = ["Silva", "Jansen", "Moreau", "Rossi", "Yilmaz", "Haddad", "Larsen", "Costa", "Novak", "Berg"];
const cities = ["Rotterdam", "Lisbon", "Berlin", "Oslo", "Milan", "Istanbul"];
const statuses: Status[] = ["Active", "Active", "Remote", "Active", "On leave", "Remote"];

// Deterministic, so reviews and screenshots always see the same people.
export const employees: Employee[] = Array.from({ length: 42 }, (_, i) => ({
    id: `emp-${i + 1}`,
    name: `${first[i % first.length]} ${last[(i * 7 + 3) % last.length]}`,
    department: departments[(i * 3 + 1) % departments.length],
    city: cities[(i * 5 + 2) % cities.length],
    salary: 38000 + ((i * 7919) % 41) * 1250,
    joined: new Date(2017 + (i % 8), (i * 5) % 12, 1 + ((i * 11) % 27)),
    status: statuses[(i * 2 + 1) % statuses.length]
}));

// How the data source reads an employee by attribute id, to filter and sort in memory.
export const fields: Record<string, (e: Employee) => unknown> = {
    name: e => e.name,
    department: e => e.department,
    city: e => e.city,
    salary: e => e.salary,
    joined: e => e.joined,
    status: e => e.status
};
