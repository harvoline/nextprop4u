import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "../lib/config";

export default function robots(): MetadataRoute.Robots {
  const isStaging =
    process.env.VERCEL_ENV === "preview" ||
    process.env.NEXT_PUBLIC_NOINDEX === "true";

  // Automatically block all crawlers on Vercel Preview / staging domains so staging never competes with production SEO
  if (isStaging) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    };
  }

  const disallow = ["/dashboard", "/akaun", "/login", "/auth/", "/api/"];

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
    sitemap: `${SITE_CONFIG.url}/sitemap.xml`,
    host: SITE_CONFIG.url,
  };
}
