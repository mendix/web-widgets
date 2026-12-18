export interface Country {
    code: string;
    name: string;
    capital: string;
}

export const countries: Country[] = [
    { code: "BR", name: "Brazil", capital: "Brasília" },
    { code: "CA", name: "Canada", capital: "Ottawa" },
    { code: "DE", name: "Germany", capital: "Berlin" },
    { code: "JP", name: "Japan", capital: "Tokyo" },
    { code: "KE", name: "Kenya", capital: "Nairobi" },
    { code: "NL", name: "Netherlands", capital: "Amsterdam" }
];

export const priorities = ["low", "medium", "high"];

const priorityCaptions: Record<string, string> = { low: "Low", medium: "Medium", high: "High" };

export const formatPriority = (value: string | undefined): string => (value ? priorityCaptions[value] : "");

// The widget asks for the caption of an option by its key, the text "true" or "false".
export const formatAccepted = (value: boolean | string | undefined): string =>
    value === undefined ? "" : String(value) === "true" ? "I accept the terms" : "I do not accept";

export const languages: Array<[string, string]> = [
    ["en", "English"],
    ["nl", "Dutch"],
    ["de", "German"]
];

export const formatLanguage = (value: string | undefined): string =>
    languages.find(([code]) => code === value)?.[1] ?? "";

export const identity = (value: string | undefined): string => value ?? "";
