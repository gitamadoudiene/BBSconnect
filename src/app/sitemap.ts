import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { storefrontFilter } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/boutique`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/boutique?deals=1`, lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: `${SITE_URL}/a-propos`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.5 },
  ];
  try {
    const [products, categories] = await Promise.all([
      prisma.product.findMany({
        where: { AND: [storefrontFilter], variants: { some: {} } },
        select: { slug: true, updatedAt: true },
      }),
      prisma.category.findMany({
        where: { active: true, OR: [{ parentId: null }, { parent: { active: true } }] },
        select: { slug: true },
      }),
    ]);
    return [
      ...pages,
      ...categories.map((c) => ({ url: `${SITE_URL}/boutique?categorie=${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
      ...products.map((p) => ({ url: `${SITE_URL}/boutique/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
    ];
  } catch {
    // Database unreachable: still serve the static pages.
    return pages;
  }
}
