import type { MetadataRoute } from "next";

const LAST_MODIFIED = new Date("2026-12-02T00:00:00+08:00");

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://nextprop4u.com";

  return [
    {
      url: baseUrl,
      lastModified: LAST_MODIFIED,
      changeFrequency: "daily",
      priority: 1.0,
      images: [
        `${baseUrl}/images/og-image.jpg`,
        `${baseUrl}/images/please_follow_my_picture_and_3de36cdc_2K.jpg`,
      ],
    },
    {
      url: `${baseUrl}/kalkulator`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/kalkulator/pinjaman-perumahan`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/kalkulator/kos-beli-rumah`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/kalkulator/duti-setem-legal-fee`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/kalkulator/deposit-sewa-rumah`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/kalkulator/rental-yield`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/kalkulator/tenancy-agreement`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];
}
