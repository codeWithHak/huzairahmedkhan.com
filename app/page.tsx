import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import { HomeProvider } from "@/components/home/store";
import { Header } from "@/components/home/Header";
import { Hero } from "@/components/home/Hero";
import { Reach } from "@/components/home/Reach";
import { Journey } from "@/components/home/Journey";
import { Offer } from "@/components/home/Offer";
import { Proof } from "@/components/home/Proof";
import { Faq } from "@/components/home/Faq";
import { Close } from "@/components/home/Close";
import { BriefBar } from "@/components/home/BriefBar";
import { Footer } from "@/components/home/Footer";
import { SITE_URL } from "@/lib/site";
import { homeJsonLd } from "@/lib/structured-data";
import "@/components/home/home.css";

const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"] });

const title = "MCP Server and MCP Apps Developer for Claude and ChatGPT | Huzair Ahmed Khan";
const description =
  "I'm Huzair Ahmed Khan. I build the MCP server and MCP App that put your product inside Claude and ChatGPT. Try a live one on this page.";

export const metadata: Metadata = {
  title,
  description,
  keywords: null,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    type: "website",
    url: SITE_URL,
    siteName: "Huzair Ahmed Khan",
    locale: "en_US",
    images: [{ url: "/home/og.png", width: 1200, height: 630, alt: "Huzair Ahmed Khan builds MCP Apps" }],
  },
  twitter: { card: "summary_large_image", title, description, creator: "@HuzairK36769348", images: ["/home/og.png"] },
};

export const viewport: Viewport = { themeColor: "#0B0C09", viewportFit: "cover" };

export default function Home() {
  return (
    <HomeProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd()).replace(/</g, "\\u003c") }}
      />
      <div className={`hz ${grotesk.variable}`}>
        <Header />
        <main id="main-content">
          <Hero />
          <Reach />
          <Proof />
          <Journey />
          <Offer />
          <Faq />
          <Close />
        </main>
        <Footer />
        <BriefBar />
      </div>
    </HomeProvider>
  );
}
