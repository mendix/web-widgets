declare module "*.xml?raw" {
    const content: string;
    export default content;
}

declare module "*.html?url" {
    const url: string;
    export default url;
}
