#!/usr/bin/env node
// Validates the Maia skill files (.maia/SKILL.md) of pluggable widgets against the widget XML,
// so property keys and values in them cannot drift from the schema.
//
// Usage: node automation/scripts/check-maia.mjs [<widget-folder> ...]
// Without arguments it checks every widget under packages/pluggableWidgets that has a .maia folder.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "../..");
const widgetsRoot = join(repoRoot, "packages/pluggableWidgets");

const MAX_DESCRIPTION = 1024;
const MAX_LINES = 200;
const LITERALS = new Set(["true", "false"]);
const SELECTION_VALUES = new Set(["None", "Single", "Multi"]);

function readWidgetSchema(widgetDir) {
    const srcDir = join(widgetDir, "src");
    const xmlFile = readdirSync(srcDir).find(f => f.endsWith(".xml") && f !== "package.xml");
    if (!xmlFile) {
        return undefined;
    }
    const xml = readFileSync(join(srcDir, xmlFile), "utf8");
    const id = xml.match(/<widget[^>]*\sid="([^"]+)"/)?.[1];
    const properties = new Map();
    // Object properties nest <property> elements, so a property's own body ends at the next <property> tag.
    const tags = [...xml.matchAll(/<property\s[^>]*?key="([^"]+)"[^>]*?type="([^"]+)"[^>]*>/g)];
    tags.forEach((tag, i) => {
        const [, key, type] = tag;
        const body = xml.slice(tag.index + tag[0].length, tags[i + 1]?.index ?? xml.length);
        const values = new Set();
        if (type === "enumeration") {
            for (const [, value] of body.matchAll(/<enumerationValue\s+key="([^"]+)"/g)) {
                values.add(value);
            }
        } else if (type === "boolean") {
            values.add("true").add("false");
        } else if (type === "selection") {
            for (const [, value] of body.matchAll(/<selectionType\s+name="([^"]+)"/g)) {
                values.add(value);
            }
            if (values.size === 0) {
                SELECTION_VALUES.forEach(v => values.add(v));
            }
        }
        properties.set(key, { type, values });
    });
    const systemProperties = new Set(
        [...xml.matchAll(/<(?:systemProperty|actionVariable)\s+key="([^"]+)"/g)].map(m => m[1])
    );
    return { id, xmlFile, properties, systemProperties };
}

function parseFrontmatter(text) {
    const match = text.match(/^---\n([\s\S]*?)\n---\n/);
    if (!match) {
        return undefined;
    }
    const fields = {};
    for (const line of match[1].split("\n")) {
        const field = line.match(/^([a-zA-Z-]+):\s*(.*)$/);
        if (field) {
            fields[field[1]] = field[2].trim();
        }
    }
    return fields;
}

function stripCodeBlocks(text) {
    return text.replace(/```[\s\S]*?```/g, block => block.replace(/[^\n]/g, " "));
}

function lineOf(text, index) {
    return text.slice(0, index).split("\n").length;
}

function checkSkillFile(file, schema) {
    const errors = [];
    const warnings = [];
    const text = readFileSync(file, "utf8");
    const error = (line, msg) => errors.push(`${line ? `line ${line}: ` : ""}${msg}`);

    const frontmatter = parseFrontmatter(text);
    if (!frontmatter) {
        error(1, "missing YAML frontmatter (--- name / description ---)");
    } else {
        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(frontmatter.name ?? "")) {
            error(2, "frontmatter `name` must be lowercase words joined by hyphens");
        }
        const description = frontmatter.description ?? "";
        if (!description) {
            error(3, "frontmatter `description` is missing");
        } else if (description.length > MAX_DESCRIPTION) {
            error(3, `frontmatter \`description\` is ${description.length} characters, max ${MAX_DESCRIPTION}`);
        } else if (schema.id && !description.includes(schema.id)) {
            error(3, `frontmatter \`description\` must contain the widget id ${schema.id}`);
        }
    }

    const lineCount = text.split("\n").length;
    if (lineCount > MAX_LINES) {
        warnings.push(`${lineCount} lines; keep SKILL.md under ${MAX_LINES} and move detail to a linked file`);
    }

    const body = stripCodeBlocks(text.replace(/^---\n[\s\S]*?\n---\n/, m => m.replace(/[^\n]/g, " ")));
    const known = key => schema.properties.has(key) || schema.systemProperties.has(key);
    const allValues = new Set([...schema.properties.values()].flatMap(p => [...p.values]));

    const reported = new Set();

    // `key` = `value` pairs: the value must be valid for that property.
    for (const m of body.matchAll(/`(?:[a-z]+:)?([A-Za-z][A-Za-z0-9]*)`\s*=\s*`([^`]+)`/g)) {
        const [, key, value] = m;
        const property = schema.properties.get(key);
        if (!property) {
            continue;
        }
        if (property.values.size > 0 && !property.values.has(value)) {
            reported.add(`${lineOf(body, m.index)}:${value}`);
            error(
                lineOf(body, m.index),
                `\`${value}\` is not a value of \`${key}\` (${[...property.values].join(", ")})`
            );
        }
    }

    // Every other identifier in backticks must be a property key, a system property, or an enumeration value.
    for (const m of body.matchAll(/`([^`\n]+)`/g)) {
        const raw = m[1];
        const token = raw.replace(/^[a-z]+:/, "");
        if (!/^[A-Za-z][A-Za-z0-9]*$/.test(token) || LITERALS.has(token)) {
            continue;
        }
        if (known(token) || allValues.has(token) || reported.has(`${lineOf(body, m.index)}:${raw}`)) {
            continue;
        }
        const message = `\`${raw}\` is not a property key or value in ${schema.xmlFile}`;
        // A single lowercase word may be an example value; a camelCase word is almost always a property key.
        if (/^[a-z]+$/.test(token)) {
            warnings.push(`line ${lineOf(body, m.index)}: ${message}`);
        } else {
            error(lineOf(body, m.index), message);
        }
    }

    return { errors, warnings };
}

function rollupShipsMaia(widgetDir) {
    return readdirSync(widgetDir)
        .filter(f => /^rollup\.config\.(m?js|cjs)$/.test(f))
        .some(f => readFileSync(join(widgetDir, f), "utf8").includes("rollup-web-widgets/copyFiles"));
}

function main() {
    const requested = process.argv.slice(2);
    const widgets = requested.length
        ? requested
        : readdirSync(widgetsRoot).filter(w => existsSync(join(widgetsRoot, w, ".maia")));

    let failed = false;
    for (const widget of widgets) {
        const widgetDir = join(widgetsRoot, widget);
        const maiaDir = join(widgetDir, ".maia");
        const label = relative(repoRoot, maiaDir);
        if (!existsSync(widgetDir) || !statSync(widgetDir).isDirectory()) {
            console.error(`✖ ${widget}: no such widget in packages/pluggableWidgets`);
            failed = true;
            continue;
        }
        const skillFile = join(maiaDir, "SKILL.md");
        if (!existsSync(skillFile)) {
            console.error(`✖ ${label}: SKILL.md not found`);
            failed = true;
            continue;
        }
        const schema = readWidgetSchema(widgetDir);
        if (!schema) {
            console.error(`✖ ${widget}: widget XML not found in src/`);
            failed = true;
            continue;
        }
        const { errors, warnings } = checkSkillFile(skillFile, schema);
        if (!rollupShipsMaia(widgetDir)) {
            errors.push("rollup config does not use @mendix/rollup-web-widgets/copyFiles, so .maia is not shipped");
        }
        const mark = errors.length ? "✖" : "✔";
        console[errors.length ? "error" : "log"](`${mark} ${label}/SKILL.md`);
        errors.forEach(e => console.error(`    error: ${e}`));
        warnings.forEach(w => console.warn(`    warning: ${w}`));
        failed ||= errors.length > 0;
    }
    if (widgets.length === 0) {
        console.log("No widgets with a .maia folder.");
    }
    process.exit(failed ? 1 : 0);
}

main();
