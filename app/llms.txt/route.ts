// /llms.txt: a short Markdown guide to this site for AI agents and assistants
// (proposal at https://llmstxt.org). Google Search ignores it; it costs nothing and
// helps agents that read it. Built from the same data the pages show.
import { getAllProjects } from "@/lib/projects";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import { SAME_AS } from "@/lib/structured-data";
import { CASES, FAQ, OFFER, STEPS } from "@/lib/home-content";

export const dynamic = "force-static";

export function GET() {
  const projects = getAllProjects();
  const lines = [
    "# Huzair Ahmed Khan",
    "",
    "> AI engineer in Lahore, Pakistan. I build production Claude connectors (MCP servers) and AI agents for software companies and AI agencies, so their customers can use their product from inside Claude.",
    "",
    `Website: ${SITE_URL}`,
    "",
    `## Offer: ${OFFER.name}`,
    "",
    OFFER.summary,
    "",
    ...OFFER.includes.map((item) => `- ${item}`),
    "",
    `What I need from you: ${OFFER.needs.join(", ")}.`,
    `Payment: ${OFFER.payment}`,
    "",
    "## How it works",
    "",
    ...STEPS.map((step) => `- ${step.when}, ${step.title}: ${step.body}`),
    "",
    "## Case studies",
    "",
    ...CASES.map((c) => `- [${c.title}](${absoluteUrl(`/work/${c.slug}`)}): ${c.summary}`),
    "",
    "## FAQ",
    "",
    ...FAQ.flatMap((item) => [`### ${item.q}`, "", item.a, ""]),
    "## Earlier projects",
    "",
    ...projects.map(
      (p) => `- [${p.title}](${absoluteUrl(`/projects/${p.slug}`)}): ${p.description}`
    ),
    "",
    "## Contact and profiles",
    "",
    `- [Homepage, with booking and WhatsApp](${SITE_URL})`,
    ...SAME_AS.map((url) => `- ${url}`),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
