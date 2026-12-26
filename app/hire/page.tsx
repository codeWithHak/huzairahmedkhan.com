import type { Metadata } from "next";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Services from "@/components/Services";
import Projects from "@/components/Projects";
import TechStack from "@/components/TechStack";
import Process from "@/components/Process";
import Contact from "@/components/Contact";
import SiteFooter from "@/components/SiteFooter";
import { getFeaturedProjects, getProjectCount } from "@/lib/projects";
import { hireJsonLd } from "@/lib/structured-data";

// Title and description come from the root layout. Open Graph is set here because its
// URL must be this page: link previews follow og:url, and the homepage is a different page.
export const metadata: Metadata = {
  alternates: { canonical: "/hire" },
  openGraph: {
    title: "Huzair Ahmed Khan | MCP Server and AI Agent Developer",
    description: "I build MCP servers and MCP Apps that put your product inside Claude and ChatGPT.",
    type: "profile",
    url: "/hire",
    siteName: "Huzair Ahmed Khan",
    locale: "en_US",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Huzair Ahmed Khan — MCP Server and AI Agent Developer",
      },
    ],
  },
};

export default function Hire() {
  const featuredProjects = getFeaturedProjects(3);
  const totalCount = getProjectCount();

  return (
    <>
      <main id="main-content" className="min-h-screen bg-black grid-bg">
        <Hero />
        <About />
        <Services />
        <Projects projects={featuredProjects} totalCount={totalCount} />
        <TechStack />
        <Process />
        <Contact />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(hireJsonLd()) }}
        />
      </main>
      <SiteFooter />
    </>
  );
}
