// Case study: JJ Brain. Hand-written HTML with its own drawings
// (content/jj-brain.html, files in public/home/guides/jj-brain).
import { JJ_BRAIN } from "@/lib/mcp-content";
import { caseStudyJsonLd } from "@/lib/mcp-seo";
import { absoluteUrl } from "@/lib/site";
import { staticPage } from "@/lib/static-page";

export const dynamic = "force-static";

export function GET() {
  const page = JJ_BRAIN;
  return staticPage("jj-brain.html", caseStudyJsonLd(), {
    TITLE: page.metaTitle,
    DESCRIPTION: page.description,
    URL: absoluteUrl(page.path),
    IMAGE: absoluteUrl(page.image),
    UPDATED: page.updated,
  });
}
