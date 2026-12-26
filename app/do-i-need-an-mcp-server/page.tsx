import type { Metadata } from "next";
import { McpNeedPage } from "@/components/mcp/McpPage";
import { MCP_NEED_PAGE } from "@/lib/mcp-content";
import { guideJsonLd, mcpMetadata } from "@/lib/mcp-seo";

export const metadata: Metadata = mcpMetadata(MCP_NEED_PAGE);

export default function Page() {
  return (
    <>
      <McpNeedPage />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(guideJsonLd(MCP_NEED_PAGE)) }}
      />
    </>
  );
}
