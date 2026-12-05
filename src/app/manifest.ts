import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Branded Creations - Dashboard",
    short_name: "BC Dashboard",
    description:
      "Unified studio command center for Branded Creations projects, prompts, news, GitHub, and Vercel ops.",
    start_url: "/",
    display: "standalone",
    background_color: "#08090D",
    theme_color: "#C6FF00",
    icons: [
      {
        src: "/graphics/bc-icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/graphics/bc-icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
