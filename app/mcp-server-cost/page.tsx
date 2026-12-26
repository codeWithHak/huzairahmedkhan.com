import type { Metadata } from "next";
import { McpCostPage } from "@/components/mcp/McpPage";
import { MCP_COST_PAGE } from "@/lib/mcp-content";
import { guideJsonLd, mcpMetadata } from "@/lib/mcp-seo";

export const metadata: Metadata = mcpMetadata(MCP_COST_PAGE);

export default function Page() {
  return (
    <>
      <McpCostPage />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(guideJsonLd(MCP_COST_PAGE)) }}
      />
    </>
  );
}
