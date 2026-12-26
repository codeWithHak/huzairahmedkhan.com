// Guide: which MCP tools to build first. Hand-written HTML with its own drawings
// (content/which-mcp-tools-to-build-first.html, files in public/home/guides/tools-first).
import { MCP_TOOLS_GUIDE } from "@/lib/mcp-content";
import { guideJsonLd } from "@/lib/mcp-seo";
import { absoluteUrl } from "@/lib/site";
import { staticPage } from "@/lib/static-page";

export const dynamic = "force-static";

export function GET() {
  const page = MCP_TOOLS_GUIDE;
  return staticPage("which-mcp-tools-to-build-first.html", guideJsonLd(page), {
    TITLE: page.metaTitle,
    DESCRIPTION: page.description,
    URL: absoluteUrl(page.path),
    IMAGE: absoluteUrl(page.image),
    UPDATED: page.updated,
  });
}
