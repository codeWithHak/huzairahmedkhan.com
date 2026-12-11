// JSON-LD for search engines and AI answer engines.
// Everything here must match what the page visibly says (Google's structured data rule).
import { SITE_URL, absoluteUrl } from "@/lib/site";
import type { Project } from "@/lib/projects";
import { FAQ, OFFER } from "@/lib/home-content";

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

// The one service the homepage Offer section shows. Kept in sync with
// lib/home-content.ts so the markup never says more than the page.
export const SERVICES = [
  {
    name: OFFER.name,
    description: OFFER.summary,
  },
];

const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Huzair Ahmed Khan",
  jobTitle: "AI Engineer",
  description:
    "AI engineer in Lahore who builds production Claude connectors (MCP servers) and AI agents for software companies and AI agencies.",
  url: SITE_URL,
  image: absoluteUrl("/profile.png"),
  address: {
    "@type": "PostalAddress",
    addressLocality: "Lahore",
    addressCountry: "PK",
  },
  knowsAbout: [
    "Claude",
    "Claude connectors",
    "Model Context Protocol (MCP)",
    "Remote MCP servers",
    "AI agents",
    "OAuth and Microsoft Entra ID sign-in",
    "Salesforce",
    "HubSpot",
    "SharePoint and Power Automate",
    "Python",
    "Next.js",
  ],
  sameAs: SAME_AS,
};

export function homeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: "Huzair Ahmed Khan",
        inLanguage: "en",
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profilepage`,
        url: SITE_URL,
        name: "Huzair Ahmed Khan | Claude Connectors and AI Agents",
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
      },
      person,
      ...SERVICES.map((service, i) => ({
        "@type": "Service",
        "@id": `${SITE_URL}/#service-${i + 1}`,
        name: service.name,
        description: service.description,
        serviceType: service.name,
        provider: { "@id": PERSON_ID },
        areaServed: "Worldwide",
        url: `${SITE_URL}/#offer`,
      })),
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        url: `${SITE_URL}/#faq`,
        mainEntity: FAQ.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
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
