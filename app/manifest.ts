import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Huzair Ahmed Khan | MCP Server and AI Agent Developer",
    short_name: "HAK",
    description:
      "I build MCP servers and MCP Apps that put your product inside Claude and ChatGPT.",
    start_url: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#BFE600",
    icons: [
      {
        src: "/icon.svg?v=chat",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/favicon.ico?v=chat",
        sizes: "16x16 32x32 48x48 256x256",
        type: "image/x-icon",
      },
    ],
  };
}
