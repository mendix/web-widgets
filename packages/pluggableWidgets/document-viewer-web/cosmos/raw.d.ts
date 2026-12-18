declare module "*.xml?raw" {
    const content: string;
    export default content;
}

declare module "*?url" {
    const url: string;
    export default url;
}
