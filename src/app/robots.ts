import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Shop filters robots must not crawl: their combinations are near-infinite
 * (a crawl trap that burned the Vercel quota in Nov. 2026). Only the plain
 * listing and `/boutique?categorie=x` stay crawlable. */
const SHOP_FILTERS = ["marque", "os", "prix", "min", "max", "couleur", "tri", "q", "deals", "collection"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dashboard",
          "/api/",
          "/compte",
          "/panier",
          "/checkout",
          "/commande/",
          "/connexion",
          "/inscription",
          "/favoris",
          ...SHOP_FILTERS.flatMap((k) => [`/boutique?${k}=`, `/boutique?*&${k}=`]),
          // Anything beyond a single parameter (categorie=x&…).
          "/boutique?*&",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
