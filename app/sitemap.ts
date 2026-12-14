import type { MetadataRoute } from "next";
import { caseStudySlugs } from "@/content";
import { SITE_URL } from "@/lib/siteConfig";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const base = SITE_URL.replace(/\/+$/, "");
  const coreRoutes = ["", "/projects", "/lab", "/hire", "/resume", "/legal"];

  return [
    ...coreRoutes.map((route) => ({
      url: `${base}${route}/`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1.0 : 0.85,
    })),
    ...caseStudySlugs.map((slug) => ({
      url: `${base}/work/${slug}/`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
  ];
}
