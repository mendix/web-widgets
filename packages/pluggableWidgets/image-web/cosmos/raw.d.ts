declare module "*.xml?raw" {
    const content: string;
    export default content;
}

declare module "*.svg?no-inline" {
    const url: string;
    export default url;
}
