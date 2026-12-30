import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Phoenix by Saz Enterprises",
    short_name: "Phoenix Store",
    description:
      "Shop & manage Phoenix by Saz Enterprises — Super Oil, 100% Organic Vitamin Herbs, and Vintage Paintings.",
    start_url: "/admin",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#000000",
    icons: [
      {
        src: "/images/logo-round.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/images/logo-round.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Admin Orders",
        short_name: "Orders",
        url: "/admin",
        icons: [{ src: "/images/logo-round.png", sizes: "192x192" }],
      },
      {
        name: "Shop Storefront",
        short_name: "Shop",
        url: "/shop",
        icons: [{ src: "/images/logo-round.png", sizes: "192x192" }],
      },
    ],
  };
}
