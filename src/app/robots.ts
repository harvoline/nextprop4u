import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const disallow = [
    "/dashboard",
    "/login",
    "/auth/",
    "/api/sync",
    "/api/admin",
    "/api/leads",
    "/api/payments",
    "/api/listings/submit",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/feeds/"],
        disallow,
      },
      {
        userAgent: "Googlebot",
        allow: ["/", "/api/feeds/"],
        disallow,
      },
    ],
    sitemap: "https://nextprop4u.com/sitemap.xml",
    host: "https://nextprop4u.com",
  };
}
