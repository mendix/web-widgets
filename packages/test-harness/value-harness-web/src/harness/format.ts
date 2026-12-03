const LIST_LIMIT = 8;
const LIST_HEAD = 3;
const LIST_TAIL = 2;
const INLINE_WIDTH = 100;
const CHANGE_SIDE_WIDTH = 60;

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

function isPrimitive(value: unknown): boolean {
    return value === null || typeof value !== "object";
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Long lists of plain values (ids, names) keep their first and last entries and say how many were left out. */
export function shorten(value: unknown): Json {
    if (Array.isArray(value)) {
        if (value.length > LIST_LIMIT && value.every(isPrimitive)) {
            const hidden = value.length - LIST_HEAD - LIST_TAIL;
            return [
                ...value.slice(0, LIST_HEAD).map(shorten),
                `… ${hidden} more (${value.length} total) …`,
                ...value.slice(-LIST_TAIL).map(shorten)
            ];
        }
        return value.map(shorten);
    }
    if (isRecord(value)) {
        return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, shorten(v)]));
    }
    return value as Json;
}

function compact(value: Json): string {
    if (Array.isArray(value)) {
        return `[${value.map(compact).join(", ")}]`;
    }
    if (isRecord(value)) {
        return `{ ${Object.entries(value)
            .map(([key, v]) => `${JSON.stringify(key)}: ${compact(v as Json)}`)
            .join(", ")} }`;
    }
    return JSON.stringify(value);
}

/**
 * Pretty JSON that stays short: anything that fits on a line stays on one line,
 * so a list of rows prints one row per line.
 */
export function pretty(value: unknown, indent = ""): string {
    const json = shorten(value);
    const oneLine = compact(json);
    if (isPrimitive(json) || oneLine.length + indent.length <= INLINE_WIDTH) {
        return oneLine;
    }
    const inner = `${indent}  `;
    if (Array.isArray(json)) {
        return `[\n${json.map(v => inner + pretty(v, inner)).join(",\n")}\n${indent}]`;
    }
    const entries = Object.entries(json as Record<string, Json>);
    return `{\n${entries.map(([key, v]) => `${inner}${JSON.stringify(key)}: ${pretty(v, inner)}`).join(",\n")}\n${indent}}`;
}

function clip(text: string): string {
    return text.length > CHANGE_SIDE_WIDTH ? `${text.slice(0, CHANGE_SIDE_WIDTH - 1)}…` : text;
}

const MAX_CHANGE_PARTS = 4;

function side(value: unknown): string {
    return clip(compact(shorten(value ?? null)));
}

function sameJson(a: unknown, b: unknown): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
}

function label(path: string, text: string): string {
    return path ? `${path}: ${text}` : text;
}

/** One part per changed leaf; lists that grow or shrink say which entries came and went. */
function changeParts(from: unknown, to: unknown, path: string, depth: number): string[] {
    if (depth < 2 && isRecord(from) && isRecord(to)) {
        const keys = [...new Set([...Object.keys(from), ...Object.keys(to)])];
        return keys
            .filter(key => !sameJson(from[key], to[key]))
            .flatMap(key => changeParts(from[key], to[key], path ? `${path}.${key}` : key, depth + 1));
    }
    if (depth < 2 && Array.isArray(from) && Array.isArray(to)) {
        if (from.length === to.length) {
            return from.flatMap((item, i) =>
                sameJson(item, to[i]) ? [] : changeParts(item, to[i], `${path}[${i}]`, depth + 1)
            );
        }
        const fromJson = new Set(from.map(item => JSON.stringify(item)));
        const toJson = new Set(to.map(item => JSON.stringify(item)));
        return [
            label(path, `length ${from.length} → ${to.length}`),
            ...to.filter(item => !fromJson.has(JSON.stringify(item))).map(item => `+ ${side(item)}`),
            ...from.filter(item => !toJson.has(JSON.stringify(item))).map(item => `− ${side(item)}`)
        ];
    }
    return [label(path, `${side(from)} → ${side(to)}`)];
}

/** `old → new`, narrowed to what changed: `amount: 10.5 → 11.5`, `[0].amount: 10.5 → 11.5`, `length 25 → 26; + "Item 26"`. */
export function describeChange(from: unknown, to: unknown): string {
    const parts = changeParts(from, to, "", 0);
    const shown = parts.slice(0, MAX_CHANGE_PARTS);
    const more = parts.length - shown.length;
    return more > 0 ? `${shown.join("; ")}; (${more} more)` : shown.join("; ");
}

export function clockTime(epochMs: number): string {
    const d = new Date(epochMs);
    const pad = (n: number, width = 2): string => String(n).padStart(width, "0");
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}
