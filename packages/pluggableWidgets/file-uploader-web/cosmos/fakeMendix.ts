import { Big } from "big.js";
import type { ObjectItem } from "mendix";
import standInPage from "./download-stand-in.html?url";

export type ServerMode = "instant" | "hold" | "fail";

export interface FakeObject {
    id: string;
    name: string;
    size: number;
    mimeType: string;
    hasContents: boolean;
    changedDate: number;
    imageUrl?: string;
    server: FakeServer;
}

export interface ExistingFile {
    name: string;
    size: number;
    mimeType: string;
    color?: string;
}

let counter = 0;
const registry = new Map<string, FakeObject>();
const objectSymbol = Symbol("mxObject");

function readAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

export function svgImage(label: string, color: string): string {
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120"><rect width="160" height="120" fill="${color}"/>` +
        `<text x="80" y="66" font-family="sans-serif" font-size="16" fill="#fff" text-anchor="middle">${label}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** The part of the Mendix runtime the File uploader talks to: it creates the object, stores the content, removes it. */
export class FakeServer {
    objects: FakeObject[] = [];
    mode: ServerMode = "instant";
    version = 0;
    saved: string[] = [];
    heldCount = 0;
    private held: Array<() => void> = [];
    private listeners = new Set<() => void>();
    private items = new Map<string, ObjectItem>();

    constructor(
        private readonly createDelay = 0,
        private readonly failNames?: RegExp
    ) {}

    subscribe = (listener: () => void): (() => void) => {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    };

    getVersion = (): number => this.version;

    private changed(): void {
        this.version++;
        this.listeners.forEach(listener => listener());
    }

    itemOf(object: FakeObject): ObjectItem {
        let item = this.items.get(object.id);
        if (!item) {
            // The widget asks the item itself whether it already holds a file, through its first symbol property.
            item = {
                id: object.id,
                [objectSymbol]: { get2: (name: string) => (name === "HasContents" ? object.hasContents : undefined) }
            } as unknown as ObjectItem;
            this.items.set(object.id, item);
        }
        return item;
    }

    listItems(): ObjectItem[] {
        return this.objects.map(object => this.itemOf(object));
    }

    nameOf(id: string): string {
        return registry.get(id)?.name || "(new object)";
    }

    addExisting(file: ExistingFile): void {
        const object: FakeObject = {
            id: `obj_${++counter}`,
            name: file.name,
            size: file.size,
            mimeType: file.mimeType,
            hasContents: true,
            changedDate: Date.now(),
            imageUrl: file.mimeType.startsWith("image/") ? svgImage(file.name, file.color ?? "#5b6b8c") : undefined,
            server: this
        };
        registry.set(object.id, object);
        this.objects.push(object);
    }

    /** The action to create a file object: a new empty object arrives in the data source. */
    createObject(): void {
        setTimeout(() => {
            const object: FakeObject = {
                id: `obj_${++counter}`,
                name: "",
                size: 0,
                mimeType: "",
                hasContents: false,
                changedDate: Date.now(),
                server: this
            };
            registry.set(object.id, object);
            this.objects.push(object);
            this.changed();
        }, this.createDelay);
    }

    async save(object: FakeObject, file: File): Promise<void> {
        if (this.mode === "hold") {
            this.heldCount++;
            this.changed();
            await new Promise<void>(resolve => this.held.push(resolve));
            this.heldCount--;
        }
        if (this.mode === "fail" || this.failNames?.test(file.name)) {
            throw new Error("The server did not accept the file.");
        }
        object.name = file.name;
        object.size = file.size;
        object.mimeType = file.type;
        object.hasContents = true;
        object.changedDate = Date.now();
        if (file.type.startsWith("image/")) {
            object.imageUrl = await readAsDataUrl(file);
        }
        this.saved.push(file.name);
        this.changed();
    }

    release(): void {
        this.held.splice(0).forEach(resolve => resolve());
    }

    remove(object: FakeObject): void {
        registry.delete(object.id);
        this.objects = this.objects.filter(candidate => candidate !== object);
        this.changed();
    }

    removeById(id: string): void {
        const object = registry.get(id);
        if (object) {
            this.remove(object);
        }
    }
}

function attribute(object: FakeObject, name: string): string | number | boolean | Big {
    switch (name) {
        case "Name":
            return object.name;
        case "Size":
            return new Big(object.size);
        case "HasContents":
            return object.hasContents;
        case "changedDate":
            return object.changedDate;
        default:
            return "";
    }
}

// The widget opens this address in a new tab, and browsers don't allow a data: address there, so it is a real page.
function standInUrl(object: FakeObject): string {
    const url = new URL(standInPage, window.location.href);
    url.searchParams.set("name", object.name);
    url.searchParams.set("size", String(object.size));
    return url.href;
}

const data = {
    saveDocument(
        guid: string,
        _name: string,
        _params: unknown,
        file: File,
        callback: () => void,
        error: (e: unknown) => void
    ): void {
        const object = registry.get(guid);
        if (!object) {
            error(new Error("Unknown object"));
            return;
        }
        object.server.save(object, file).then(callback, error);
    },
    remove({ guid, callback, error }: { guid: string; callback: () => void; error: (e: unknown) => void }): void {
        const object = registry.get(guid);
        if (!object) {
            error(new Error("Unknown object"));
            return;
        }
        object.server.remove(object);
        callback();
    },
    get({
        guid,
        callback,
        error
    }: {
        guid: string;
        callback: (mxObject: unknown) => void;
        error: (e: unknown) => void;
    }): void {
        const object = registry.get(guid);
        if (!object) {
            error(new Error("Unknown object"));
            return;
        }
        callback({
            getGuid: () => object.id,
            getEntity: () => "System.FileDocument",
            get: (name: string) => attribute(object, name),
            get2: (name: string) => attribute(object, name)
        });
    },
    getDocumentUrl(guid: string, _changedDate: unknown, thumbnail: boolean): string {
        const object = registry.get(guid);
        return thumbnail || !object ? `thumbnail:${guid}` : standInUrl(object);
    },
    getImageUrl(url: string, callback: (imageUrl: string) => void, error: (e: unknown) => void): void {
        const object = registry.get(url.replace("thumbnail:", ""));
        if (!object) {
            error(new Error("Unknown object"));
            return;
        }
        callback(object.imageUrl ?? svgImage(object.name.split(".").pop() ?? "", "#8a8f9c"));
    }
};

let installs = 0;
let previous: unknown;

/** Gives the page the `mx.data` client the widget calls, and takes it away again when the last user is gone. */
export function installMxClient(): () => void {
    const host = window as unknown as { mx?: unknown };
    if (installs++ === 0) {
        previous = host.mx;
        host.mx = { data };
    }
    let released = false;
    return () => {
        if (released) {
            return;
        }
        released = true;
        if (--installs === 0) {
            if (previous === undefined) {
                delete host.mx;
            } else {
                host.mx = previous;
            }
        }
    };
}
