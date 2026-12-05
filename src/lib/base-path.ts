/** Prefix for files in /public when the app is served from a sub-path (GitHub Pages preview: /Vibly). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const pub = (p: string) => `${BASE_PATH}${p}`;
