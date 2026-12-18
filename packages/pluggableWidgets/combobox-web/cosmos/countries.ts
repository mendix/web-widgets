export interface Country {
    code: string;
    name: string;
    capital: string;
}

/** The objects a Mendix app would hold in a Country entity. */
export const countries: Country[] = [
    { code: "AR", name: "Argentina", capital: "Buenos Aires" },
    { code: "AU", name: "Australia", capital: "Canberra" },
    { code: "BR", name: "Brazil", capital: "Brasília" },
    { code: "CA", name: "Canada", capital: "Ottawa" },
    { code: "CN", name: "China", capital: "Beijing" },
    { code: "EG", name: "Egypt", capital: "Cairo" },
    { code: "FR", name: "France", capital: "Paris" },
    { code: "DE", name: "Germany", capital: "Berlin" },
    { code: "IN", name: "India", capital: "New Delhi" },
    { code: "JP", name: "Japan", capital: "Tokyo" },
    { code: "KE", name: "Kenya", capital: "Nairobi" },
    { code: "MX", name: "Mexico", capital: "Mexico City" },
    { code: "NL", name: "Netherlands", capital: "Amsterdam" },
    { code: "NG", name: "Nigeria", capital: "Abuja" },
    { code: "NO", name: "Norway", capital: "Oslo" },
    { code: "ES", name: "Spain", capital: "Madrid" },
    { code: "US", name: "United States", capital: "Washington, D.C." },
    { code: "VN", name: "Vietnam", capital: "Hanoi" }
];

export const priorities = ["low", "medium", "high", "urgent"];

const priorityCaptions: Record<string, string> = { low: "Low", medium: "Medium", high: "High", urgent: "Urgent" };

export const formatPriority = (value: string | undefined): string => (value ? (priorityCaptions[value] ?? value) : "");

// The widget formats the option ids, which are strings.
export const formatActive = (value: boolean | string | undefined): string =>
    value === undefined ? "" : value === true || value === "true" ? "Yes" : "No";

export const languages: Array<[value: string, caption: string]> = [
    ["en", "English"],
    ["nl", "Dutch"],
    ["pt", "Portuguese"],
    ["es", "Spanish"]
];

export const formatLanguage = (value: string | undefined): string =>
    languages.find(([code]) => code === value)?.[1] ?? "";

export const identity = (value: string | undefined): string => value ?? "";
