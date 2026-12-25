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
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
