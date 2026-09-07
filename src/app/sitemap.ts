import type { MetadataRoute } from "next";
import { api } from "@/lib/api";
import { CATEGORY_ORDER } from "@/lib/format";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/work", "/about", "/contact", "/promotions"].map((path) => ({
    url: `${site}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const categoryRoutes = CATEGORY_ORDER.map((slug) => ({
    url: `${site}/work/${slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  let projectRoutes: MetadataRoute.Sitemap = [];
  try {
    const { data } = await api.projects({ pageSize: 60 });
    projectRoutes = data.map((p) => ({
      url: `${site}/projects/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }));
  } catch {
    // API unavailable at build — ship the static entries
  }

  return [...staticRoutes, ...categoryRoutes, ...projectRoutes];
}
