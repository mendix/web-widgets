import { existsSync, promises as fs, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { nextTick } from "process";
import { isDeepStrictEqual } from "util";
import chalk from "chalk";
import enquirer from "enquirer";
import type { PackageListing } from "./monorepo.ts";
import { Version } from "./version.ts";

const { prompt } = enquirer;

export type BumpVersionType = "patch" | "minor" | "major" | string;

export function getNewVersion(bumpVersionType: BumpVersionType, currentVersion: string): string {
    const version = Version.fromString(currentVersion);
    switch (bumpVersionType) {
        case "patch":
            return version.bumpPatch().format();
        case "minor":
            return version.bumpMinor().format();
        case "major":
            return version.bumpMajor().format();
        default:
            return bumpVersionType;
    }
}

export function packageXmlPath(path: string): string {
    return join(path, "src", "package.xml");
}

export function hasPackageXml(path: string): boolean {
    return existsSync(packageXmlPath(path));
}

/**
 * Returns the package.json text with only the top-level `version` value changed,
 * so formatting and key order stay as they are. Written in-house instead of with
 * `pnpm version`, which since pnpm 12 commits, tags, runs lifecycle scripts and
 * refuses a dirty working tree.
 */
export function setPackageJsonVersion(content: string, version: string, file = "package.json"): string {
    const original = JSON.parse(content);
    if (typeof original.version !== "string") {
        throw new Error(`${file} has no version field`);
    }

    const updated = content.replace(/^(\s*"version"\s*:\s*)"[^"]*"/m, `$1${JSON.stringify(version)}`);

    if (!isDeepStrictEqual(JSON.parse(updated), { ...original, version })) {
        throw new Error(`Could not set the version in ${file} without changing other fields`);
    }
    return updated;
}

export function bumpPackageJson(path: string, version: string): void {
    const packageJsonFile = join(path, "package.json");
    const content = readFileSync(packageJsonFile, "utf8");
    writeFileSync(packageJsonFile, setPackageJsonVersion(content, version, packageJsonFile));
}

export async function bumpXml(path: string, version: string): Promise<boolean> {
    const packageXmlFile = packageXmlPath(path);

    if (!hasPackageXml(path)) {
        throw new Error(`package.xml not found at ${packageXmlFile}`);
    }

    const content = await fs.readFile(packageXmlFile);
    const newContent = content.toString().replace(/version=.+xmlns/, `version="${version}" xmlns`);
    await fs.writeFile(packageXmlFile, newContent);
    return true;
}

export async function writeVersion(pkg: PackageListing, version: string): Promise<void> {
    bumpPackageJson(pkg.path, version);

    if (!hasPackageXml(pkg.path)) {
        nextTick(() => {
            const msg = `[WARN] Update version: package ${pkg.name} is missing package.xml, skip`;
            console.warn(chalk.yellow(msg));
        });
        return;
    }

    await bumpXml(pkg.path, version);
}

export async function selectBumpVersionType(currentVersion: string): Promise<BumpVersionType> {
    const { bumpType } = await prompt<{ bumpType: string }>({
        type: "autocomplete",
        name: "bumpType",
        message: "Want to bump?",
        choices: [
            {
                name: `patch [${currentVersion} -> ${getNewVersion("patch", currentVersion)}]`,
                value: "patch"
            },
            {
                name: `minor [${currentVersion} -> ${getNewVersion("minor", currentVersion)}]`,
                value: "minor"
            },
            {
                name: `major [${currentVersion} -> ${getNewVersion("major", currentVersion)}]`,
                value: "major"
            },
            {
                name: "Set manually",
                value: "set manually"
            }
        ]
    });

    if (bumpType === "set manually") {
        const { nextVersion } = await prompt<{ nextVersion: string }>({
            type: "input",
            name: "nextVersion",
            message: "Set package version to"
        });

        return nextVersion;
    } else {
        return bumpType;
    }
}

export async function getNextVersion(currentVersion: string): Promise<string> {
    const bumpVersionType = await selectBumpVersionType(currentVersion);
    const nextVersion = getNewVersion(bumpVersionType, currentVersion);
    console.log(chalk.green(`Version change: ${currentVersion} => ${nextVersion}`));
    return nextVersion;
}
