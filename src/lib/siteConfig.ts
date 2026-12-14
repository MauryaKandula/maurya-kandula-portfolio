export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const SITE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL ?? "https://mauryakandula.github.io/maurya-kandula-portfolio").replace(/\/+$/, "");

/** Prefixes static public/ assets (like /resume.pdf) when deployed under a GitHub Pages subpath. */
export function withBase(path: string): string {
  if (!path.startsWith("/")) return path;
  if (!BASE_PATH || path.startsWith(BASE_PATH + "/")) return path;
  return `${BASE_PATH}${path}`;
}

export function pageMeta(path: string, title: string, description: string) {
  const url = SITE_URL + path + "/";
  return {
    title, description, alternates: { canonical: url },
    openGraph: {
      type: "website" as const, title, description, url, siteName: "MAURYA / ZERO",
      images: [{ url: SITE_URL + "/og-image.png", width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image" as const, title, description, images: [SITE_URL + "/og-image.png"] },
  };
}
