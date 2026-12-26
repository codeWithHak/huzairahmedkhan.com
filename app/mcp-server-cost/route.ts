// Prices. Hand-written HTML with a small demo (content/mcp-server-cost.html, files in
// public/home/guides/pricing).
import { MCP_COST_PAGE } from "@/lib/mcp-content";
import { pricingJsonLd } from "@/lib/mcp-seo";
import { absoluteUrl } from "@/lib/site";
import { staticPage } from "@/lib/static-page";

export const dynamic = "force-static";

export function GET() {
  const page = MCP_COST_PAGE;
  return staticPage("mcp-server-cost.html", pricingJsonLd(), {
    TITLE: page.metaTitle,
    DESCRIPTION: page.description,
    URL: absoluteUrl(page.path),
    IMAGE: absoluteUrl(page.image),
  });
}
