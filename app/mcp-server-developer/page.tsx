import type { Metadata } from "next";
import { McpServicePage } from "@/components/mcp/McpPage";
import { MCP_SERVER_PAGE } from "@/lib/mcp-content";
import { serviceJsonLd, mcpMetadata } from "@/lib/mcp-seo";

export const metadata: Metadata = mcpMetadata(MCP_SERVER_PAGE);

export default function Page() {
  return (
    <>
      <McpServicePage page={MCP_SERVER_PAGE} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd(MCP_SERVER_PAGE)) }}
      />
    </>
  );
}
