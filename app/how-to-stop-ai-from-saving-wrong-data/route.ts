// Guide: how to stop AI from saving wrong data. Hand-written HTML with its own drawings
// (content/how-to-stop-ai-from-saving-wrong-data.html, files in public/home/guides/safe-saving).
import { MCP_SAVING_GUIDE } from "@/lib/mcp-content";
import { guideJsonLd } from "@/lib/mcp-seo";
import { absoluteUrl } from "@/lib/site";
import { staticPage } from "@/lib/static-page";

export const dynamic = "force-static";

export function GET() {
  const page = MCP_SAVING_GUIDE;
  return staticPage("how-to-stop-ai-from-saving-wrong-data.html", guideJsonLd(page), {
    TITLE: page.metaTitle,
    DESCRIPTION: page.description,
    URL: absoluteUrl(page.path),
    IMAGE: absoluteUrl(page.image),
    UPDATED: page.updated,
  });
}
