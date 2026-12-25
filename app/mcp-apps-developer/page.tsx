import type { Metadata } from "next";
import { McpServicePage } from "@/components/mcp/McpPage";
import { MCP_APPS_PAGE } from "@/lib/mcp-content";
import { serviceJsonLd, mcpMetadata } from "@/lib/mcp-seo";

export const metadata: Metadata = mcpMetadata(MCP_APPS_PAGE);

export default function Page() {
  return (
    <>
      <McpServicePage page={MCP_APPS_PAGE} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd(MCP_APPS_PAGE)) }}
      />
    </>
  );
}
