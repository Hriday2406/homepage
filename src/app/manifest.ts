import type { MetadataRoute } from "next";
import { site } from "@/content/site";

// Served at /manifest.webmanifest, and Next links it from every page. It names the site when
// it's added to a phone's home screen. The colours are the dark theme's page colour, as in
// layout.tsx's themeColor, since dark is the default.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name.first} ${site.name.last}`,
    short_name: site.name.first,
    description: site.seo.description,
    start_url: "/",
    display: "standalone",
    background_color: "#12110f",
    theme_color: "#12110f",
    icons: [
      { src: "/favicon/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/favicon/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
