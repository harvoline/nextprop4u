import type { MetadataRoute } from "next";
import { getPublishedListings } from "../lib/listings/repository";
import {
  KLANG_VALLEY_CORRIDORS,
  matchesCorridor,
} from "../lib/listings/corridors";
import { DEVELOPER_PROJECTS } from "../lib/projects/catalog";
import { SITE_CONFIG } from "../lib/config";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.url;
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/hartanah`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${baseUrl}/sewa`, lastModified: now, changeFrequency: "daily", priority: 0.92 },
    { url: `${baseUrl}/projek-baru`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...DEVELOPER_PROJECTS.map((p) => ({
      url: `${baseUrl}/projek-baru/${p.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    { url: `${baseUrl}/semak-nilai-rumah`, lastModified: now, changeFrequency: "monthly", priority: 0.88 },
    { url: `${baseUrl}/publish`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/cobroke`, lastModified: now, changeFrequency: "monthly", priority: 0.78 },
    { url: `${baseUrl}/iklan`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/kalkulator`, lastModified: now, changeFrequency: "weekly", priority: 0.92 },
    { url: `${baseUrl}/kalkulator/pinjaman-perumahan`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/kalkulator/kos-beli-rumah`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/kalkulator/duti-setem-legal-fee`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/kalkulator/deposit-sewa-rumah`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/kalkulator/rental-yield`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/kalkulator/tenancy-agreement`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/kalkulator/mrta-mlta`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/privasi`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/terma`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  // Add live verified Supabase listings dynamically
  const { listings } = await getPublishedListings({}, { allowSampleFallback: false });

  const listingEntries: MetadataRoute.Sitemap = listings.map((item) => ({
    url: `${baseUrl}/hartanah/${item.slug}`,
    lastModified: new Date(item.updated_at || now),
    changeFrequency: "weekly",
    priority: item.is_featured ? 0.88 : 0.82,
  }));

  // Index core Setapak & Wangsa Maju corridors + any corridor with >= 3 live listings
  const corridorEntries: MetadataRoute.Sitemap = KLANG_VALLEY_CORRIDORS.filter((c) => {
    if (c.slug === "setapak" || c.slug === "wangsa-maju") return true;
    const count = listings.filter((l) => matchesCorridor(l, c.name)).length;
    return count >= 3;
  }).map((c) => ({
    url: `${baseUrl}/hartanah/kawasan/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  // Index rental corridor pages once >= 3 live rental listings exist in that corridor
  const rentalCorridorEntries: MetadataRoute.Sitemap = KLANG_VALLEY_CORRIDORS.filter((c) => {
    const rentCount = listings.filter(
      (l) => l.purpose === "rent" && matchesCorridor(l, c.name)
    ).length;
    return rentCount >= 3;
  }).map((c) => ({
    url: `${baseUrl}/sewa/kawasan/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.82,
  }));

  return [...staticEntries, ...corridorEntries, ...rentalCorridorEntries, ...listingEntries];
}
