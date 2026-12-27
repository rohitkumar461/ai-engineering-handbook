import type { MetadataRoute } from "next";
import { modules } from "@/lib/content";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url.replace(/\/$/, "");
  const now = new Date();
  const staticPaths = [
    "",
    "/handbook",
    "/project",
    "/checklist",
    "/quiz",
    "/questions",
    "/glossary",
    "/cheatsheet",
  ];  return [
    ...staticPaths.map((p) => ({
      url: `${base}${p || "/"}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: p === "" ? 1 : 0.8,
    })),
    ...modules.map((m) => ({
      url: `${base}/handbook/${m.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
