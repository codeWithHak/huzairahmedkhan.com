// Guide: should your SaaS have an MCP server, for founders. Hand-written HTML with its own drawings
// (content/should-your-saas-have-an-mcp-server.html, files in public/home/guides/saas).
import { MCP_SAAS_GUIDE } from "@/lib/mcp-content";
import { guideJsonLd } from "@/lib/mcp-seo";
import { absoluteUrl } from "@/lib/site";
import { staticPage } from "@/lib/static-page";

export const dynamic = "force-static";

export function GET() {
  const page = MCP_SAAS_GUIDE;
  return staticPage("should-your-saas-have-an-mcp-server.html", guideJsonLd(page), {
    TITLE: page.metaTitle,
    DESCRIPTION: page.description,
    URL: absoluteUrl(page.path),
    IMAGE: absoluteUrl(page.image),
    UPDATED: page.updated,
  });
}
