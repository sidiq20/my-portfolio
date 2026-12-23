import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sidiq Olasode — Americana Signal Portfolio",
    short_name: "Sidiq",
    description:
      "Full Stack Developer, AI Enthusiast & Web3 Developer — an interactive portfolio you can spin, explore and question.",
    start_url: "/",
    display: "standalone",
    background_color: "#efe5cf",
    theme_color: "#0b1628",
    icons: [
      {
        src: "/football.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/football-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
