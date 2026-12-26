import type { MetadataRoute } from "next";
import { getAllProjects } from "@/lib/projects";
import { JJ_BRAIN, MCP_COST_PAGE, MCP_NEED_PAGE, MCP_SAAS_GUIDE, MCP_SAVING_GUIDE, MCP_TOOLS_GUIDE, MCP_UPDATED, MCP_WHAT_GUIDE, SERVICE_PAGES } from "@/lib/mcp-content";
import { SITE_URL } from "@/lib/site";

const BASE_URL = SITE_URL;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const projectEntries: MetadataRoute.Sitemap = getAllProjects().map((p) => ({
    url: `${BASE_URL}/projects/${p.slug}`,
    lastModified: new Date(p.date),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const mcpPages: { path: string; updated?: string }[] = [...SERVICE_PAGES, MCP_COST_PAGE, MCP_NEED_PAGE, MCP_WHAT_GUIDE, MCP_TOOLS_GUIDE, MCP_SAVING_GUIDE, MCP_SAAS_GUIDE, JJ_BRAIN];
  const mcpEntries: MetadataRoute.Sitemap = mcpPages.map((page) => ({
    url: `${BASE_URL}${page.path}`,
    lastModified: new Date(page.updated ?? MCP_UPDATED),
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  return [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/hire`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/projects`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...mcpEntries,
    ...projectEntries,
  ];
}
