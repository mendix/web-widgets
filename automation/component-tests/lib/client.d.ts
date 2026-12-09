// Only the Vite import suffixes the specs use. All of `vite/client` would clash with the widgets'
// own `*.svg` and `*.png` declarations.
declare module "*?url" {
    const url: string;
    export default url;
}
