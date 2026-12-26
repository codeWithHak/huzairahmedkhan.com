import type { Metadata } from "next";
import { JJ_BRAIN, MCP_COST_PAGE, MCP_UPDATED, PACKAGES, type Faq, type ServicePage } from "@/lib/mcp-content";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import { PERSON_ID, WEBSITE_ID, person } from "@/lib/structured-data";

type Page = { path: string; metaTitle: string; description: string };

export function mcpMetadata(page: Page): Metadata {
  // The share image is repeated because a page-level openGraph object replaces
  // the one in the layout.
  return {
    title: page.metaTitle,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: {
      title: page.metaTitle,
      description: page.description,
      url: page.path,
      type: "website",
      siteName: "Huzair Ahmed Khan",
      images: ["/opengraph-image"],
    },
    twitter: {
      card: "summary_large_image",
      title: page.metaTitle,
      description: page.description,
      images: ["/twitter-image"],
    },
  };
}

function breadcrumb(name: string, url: string) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name, item: url },
    ],
  };
}

function faqPage(url: string, faq: Faq[]) {
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function serviceJsonLd(page: ServicePage) {
  const url = absoluteUrl(page.path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: page.metaTitle,
        description: page.description,
        dateModified: page.updated ?? MCP_UPDATED,
        author: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": `${url}#service` },
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: page.name,
        serviceType: page.name,
        description: page.description,
        provider: { "@id": PERSON_ID },
        areaServed: "Worldwide",
        url,
        ...(page.priceFrom && {
          offers: {
            "@type": "Offer",
            url,
            priceSpecification: {
              "@type": "PriceSpecification",
              minPrice: page.priceFrom,
              priceCurrency: "USD",
            },
          },
        }),
      },
      faqPage(url, page.faq),
      person,
      breadcrumb(page.name, url),
    ],
  };
}

/** The three packages on /mcp-server-cost. "From" prices are given as a minimum. */
export function pricingJsonLd() {
  const page = MCP_COST_PAGE;
  const url = absoluteUrl(page.path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: page.metaTitle,
        description: page.description,
        image: absoluteUrl(page.image),
        dateModified: page.updated,
        author: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": `${url}#service` },
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: "MCP server development",
        serviceType: "MCP server development",
        description: page.description,
        provider: { "@id": PERSON_ID },
        areaServed: "Worldwide",
        url,
        offers: PACKAGES.map((item) => ({
          "@type": "Offer",
          name: item.name,
          description: item.includes,
          url,
          priceSpecification: {
            "@type": "PriceSpecification",
            ...(item.fixed ? { price: item.price } : { minPrice: item.price }),
            priceCurrency: "USD",
          },
        })),
      },
      faqPage(url, page.faq),
      person,
      breadcrumb(page.name, url),
    ],
  };
}

/** For the pages that answer a question, such as what it costs or which tools come first. */
type Guide = Pick<ServicePage, "path" | "name" | "description" | "h1" | "updated"> & { image?: string };

export function guideJsonLd(page: Guide) {
  const url = absoluteUrl(page.path);
  const updated = page.updated ?? MCP_UPDATED;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": url,
        headline: page.h1[0],
        description: page.description,
        url,
        ...(page.image && { image: absoluteUrl(page.image) }),
        datePublished: updated,
        dateModified: updated,
        author: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
      },
      person,
      breadcrumb(page.name, url),
    ],
  };
}

export function caseStudyJsonLd() {
  const url = absoluteUrl(JJ_BRAIN.path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": url,
        headline: JJ_BRAIN.h1.join(" "),
        description: JJ_BRAIN.description,
        url,
        image: absoluteUrl("/work/jj-brain-connector.webp"),
        datePublished: MCP_UPDATED,
        dateModified: MCP_UPDATED,
        author: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
      },
      person,
      breadcrumb(JJ_BRAIN.name, url),
    ],
  };
}
