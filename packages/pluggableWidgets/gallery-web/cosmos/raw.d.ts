declare module "*.xml?raw" {
    const content: string;
    export default content;
}

interface ImportMeta {
    glob(pattern: string): Record<string, unknown>;
}
