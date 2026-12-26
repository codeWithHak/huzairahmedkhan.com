// JSON-LD for search engines and AI answer engines.
// Everything here must match what the page visibly says (Google's structured data rule).
import { MCP_SERVER_PRICE_FROM } from "@/lib/mcp-content";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import type { Project } from "@/lib/projects";

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const SAME_AS = [
  "https://www.linkedin.com/in/huzair-ahmed-khan/",
  "https://github.com/codeWithHak",
  "https://www.upwork.com/freelancers/~01655224ec78cdc162",
  "https://x.com/HuzairK36769348",
  "https://www.instagram.com/huzair.01/",
  "https://www.facebook.com/profile.php?id=61587263753224",
];

// Same four services the Services section shows.
export const SERVICES = [
  {
    name: "Agentic AI Systems",
    description:
      "AI that reasons, plans, and executes complex workflows autonomously, built with OpenAI Agents SDK, custom tool integrations, and production-grade error handling.",
  },
  {
    name: "RAG Systems",
    description:
      "Chat with your data: custom embeddings with Pinecone, Chroma, or pgvector, semantic chunking, hybrid search, and citation-grounded responses.",
  },
  {
    name: "Workflow Automation",
    description:
      "End-to-end automation pipelines: lead qualification bots, support agents, WhatsApp flows, and CRM sync.",
  },
  {
    name: "MVP Development",
    description:
      "Idea to deployed prototype: FastAPI backends, Next.js frontends, and AI agents wired together, with full documentation for handoff.",
  },
];

export const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Huzair Ahmed Khan",
  jobTitle: "MCP Server and AI Agent Developer",
  description:
    "MCP server and AI agent developer who connects software to Claude and ChatGPT, and builds AI agents and automation for businesses.",
  url: SITE_URL,
  image: absoluteUrl("/profile.png"),
  address: {
    "@type": "PostalAddress",
    addressLocality: "Lahore",
    addressCountry: "PK",
  },
  knowsAbout: [
    "MCP servers",
    "MCP Apps",
    "Model Context Protocol (MCP)",
    "AI agents",
    "Agentic AI",
    "Multi-agent systems",
    "Retrieval-augmented generation (RAG)",
    "OpenAI Agents SDK",
    "Workflow automation",
    "Python",
    "FastAPI",
    "Next.js",
  ],
  sameAs: SAME_AS,
};

const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE_URL,
  name: "Huzair Ahmed Khan",
  inLanguage: "en",
  publisher: { "@id": PERSON_ID },
};

// The homepage: the MCP App offer (content/home.html).
export function homeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      website,
      person,
      {
        "@type": "Service",
        "@id": `${SITE_URL}/#mcp-app`,
        name: "MCP App development",
        serviceType: "MCP server and MCP App development",
        description:
          "An MCP App that puts your product inside Claude and ChatGPT, with sign-in as the user, approvals before anything is written, and an audit log.",
        provider: { "@id": PERSON_ID },
        audience: { "@type": "BusinessAudience", name: "Software companies" },
        areaServed: "Worldwide",
        url: SITE_URL,
        offers: {
          "@type": "Offer",
          name: "MCP server",
          priceSpecification: { "@type": "PriceSpecification", minPrice: MCP_SERVER_PRICE_FROM, priceCurrency: "USD" },
        },
      },
    ],
  };
}

// /hire: the profile page.
export function hireJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      website,
      {
        "@type": "ProfilePage",
        "@id": `${absoluteUrl("/hire")}#profilepage`,
        url: absoluteUrl("/hire"),
        name: "Huzair Ahmed Khan | MCP Server and AI Agent Developer",
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
      },
      person,
      ...SERVICES.map((service, i) => ({
        "@type": "Service",
        "@id": `${absoluteUrl("/hire")}#service-${i + 1}`,
        name: service.name,
        description: service.description,
        serviceType: service.name,
        provider: { "@id": PERSON_ID },
        areaServed: "Worldwide",
        url: `${absoluteUrl("/hire")}#services`,
      })),
    ],
  };
}

export function projectJsonLd(project: Project) {
  const url = absoluteUrl(`/projects/${project.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#work`,
        name: project.title,
        description: project.description,
        url,
        image: absoluteUrl(project.image),
        dateCreated: project.date,
        keywords: project.tags.join(", "),
        creator: { "@id": PERSON_ID },
        author: { "@type": "Person", "@id": PERSON_ID, name: "Huzair Ahmed Khan" },
        ...(project.liveUrl ? { sameAs: project.liveUrl } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Projects", item: absoluteUrl("/projects") },
          { "@type": "ListItem", position: 3, name: project.title, item: url },
        ],
      },
    ],
  };
}
