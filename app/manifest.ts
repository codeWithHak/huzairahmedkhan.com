import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Huzair Ahmed Khan | Agentic AI Developer",
    short_name: "HAK",
    description:
      "I build MCP servers and MCP Apps that put your product inside Claude and ChatGPT.",
    start_url: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#BFE600",
    icons: [
      {
        src: "/icon.svg?v=plug",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/favicon.ico?v=plug",
        sizes: "16x16 32x32 48x48 256x256",
        type: "image/x-icon",
      },
    ],
  };
}
