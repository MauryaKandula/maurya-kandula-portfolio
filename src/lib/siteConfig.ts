export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://mauryakandula.github.io/maurya-kandula-portfolio";

/** Prefixes static public/ assets (like /resume.pdf) when deployed under a GitHub Pages subpath. */
export function withBase(path: string): string {
  if (!path.startsWith("/")) return path;
  if (!BASE_PATH || path.startsWith(BASE_PATH + "/")) return path;
  return `${BASE_PATH}${path}`;
}
