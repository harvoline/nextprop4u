import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "NextProp4U — Portal Hartanah & Kalkulator Kewangan Malaysia",
    short_name: "NextProp4U",
    description:
      "Platform hartanah Malaysia untuk carian beli, jual, sewa, projek baharu serta 7 kalkulator kewangan hartanah percuma.",
    start_url: "/",
    lang: "ms-MY",
    display: "standalone",
    background_color: "#f8f6f0",
    theme_color: "#0f172a",
    categories: ["business", "finance", "real estate"],
    icons: [
      {
        src: "/images/og-image.jpg",
        sizes: "192x192 512x512",
        type: "image/jpeg",
      },
    ],
  };
}
