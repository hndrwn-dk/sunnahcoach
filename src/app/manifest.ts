import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sunnah Coach",
    short_name: "Sunnah Coach",
    description: "Living by the sunnah at every stage of life, with the hadith behind each practice.",
    start_url: "/",
    display: "standalone",
    theme_color: "#1b7a4b",
    background_color: "#f4f8f4",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
