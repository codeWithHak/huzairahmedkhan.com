// Guide: what an MCP server is, for product owners. Hand-written HTML with its own drawings
// (content/what-is-an-mcp-server.html, files in public/home/guides/what-is).
import { MCP_WHAT_GUIDE } from "@/lib/mcp-content";
import { guideJsonLd } from "@/lib/mcp-seo";
import { absoluteUrl } from "@/lib/site";
import { staticPage } from "@/lib/static-page";

export const dynamic = "force-static";

export function GET() {
  const page = MCP_WHAT_GUIDE;
  return staticPage("what-is-an-mcp-server.html", guideJsonLd(page), {
    TITLE: page.metaTitle,
    DESCRIPTION: page.description,
    URL: absoluteUrl(page.path),
    IMAGE: absoluteUrl(page.image),
    UPDATED: page.updated,
  });
}
