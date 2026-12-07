import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/dashboard", "/login", "/api/", "/auth/"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow,
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow,
      },
    ],
    sitemap: "https://nextprop4u.com/sitemap.xml",
    host: "https://nextprop4u.com",
  };
}
