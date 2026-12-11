import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Huzair Ahmed Khan | Claude Connectors and AI Agents",
    short_name: "HAK",
    description:
      "I build production Claude connectors (MCP servers) and AI agents for software companies and AI agencies. A working demo on day 5. Live in 10 days.",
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
