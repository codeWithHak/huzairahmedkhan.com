import type { Metadata } from "next";
import { JjBrainPage } from "@/components/mcp/McpPage";
import { JJ_BRAIN } from "@/lib/mcp-content";
import { caseStudyJsonLd, mcpMetadata } from "@/lib/mcp-seo";

export const metadata: Metadata = mcpMetadata(JJ_BRAIN);

export default function Page() {
  return (
    <>
      <JjBrainPage />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(caseStudyJsonLd()) }}
      />
    </>
  );
}
