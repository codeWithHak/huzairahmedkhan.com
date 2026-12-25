// The app's screen, exactly as the MCP server hands it out, for the frame on the homepage.
import { VIEW_CSP, VIEW_HTML } from "@/lib/home/mcp-view";

export const dynamic = "force-static";

export function GET() {
  return new Response(VIEW_HTML, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": VIEW_CSP,
      "Cache-Control": "public, max-age=0, must-revalidate",
      "X-Robots-Tag": "noindex",
    },
  });
}
