// /llms.txt: a short Markdown guide to this site for AI agents and assistants
// (proposal at https://llmstxt.org). Google Search ignores it; it costs nothing and
// helps agents that read it. Built from the same data the pages show.
import { getAllProjects } from "@/lib/projects";
import { JJ_BRAIN, MCP_COST_PAGE, MCP_NEED_PAGE, MCP_SAAS_GUIDE, MCP_SAVING_GUIDE, MCP_TOOLS_GUIDE, MCP_WHAT_GUIDE, SERVICE_PAGES } from "@/lib/mcp-content";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import { SAME_AS, SERVICES } from "@/lib/structured-data";

export const dynamic = "force-static";

export function GET() {
  const projects = getAllProjects();
  const lines = [
    "# Huzair Ahmed Khan",
    "",
    "> MCP server and AI agent developer in Lahore, Pakistan, working worldwide. I build MCP servers and MCP Apps that put a company's software inside Claude and ChatGPT.",
    "",
    `Website: ${SITE_URL}`,
    "",
    "## MCP servers and MCP Apps",
    "",
    ...[...SERVICE_PAGES, MCP_COST_PAGE, MCP_NEED_PAGE, MCP_WHAT_GUIDE, MCP_TOOLS_GUIDE, MCP_SAVING_GUIDE, MCP_SAAS_GUIDE, JJ_BRAIN].map(
      (p) => `- [${p.name}](${absoluteUrl(p.path)}): ${p.lede}`
    ),
    "",
    "## Other services",
    "",
    ...SERVICES.map((s) => `- ${s.name}: ${s.description}`),
    "",
    "## Projects",
    "",
    ...projects.map(
      (p) => `- [${p.title}](${absoluteUrl(`/projects/${p.slug}`)}): ${p.description}`
    ),
    "",
    "## Contact and profiles",
    "",
    `- [Book a call about an MCP App or MCP server](${SITE_URL})`,
    `- [About, services and contact](${absoluteUrl("/hire")})`,
    ...SAME_AS.map((url) => `- ${url}`),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
