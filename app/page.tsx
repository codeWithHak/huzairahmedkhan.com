import {
  AboutMe,
  CaseStudies,
  ClientStrip,
  Faq,
  FinalCta,
  HomeHero,
  HowItWorks,
  Offer,
  SiteFooter,
  SiteHeader,
  TryWhozy,
} from "@/components/home/Sections";
import { homeJsonLd } from "@/lib/structured-data";

// Client-first homepage: offer, proof, process, FAQ. The earlier
// components (Hero, About, Services, ...) stay in the repo for now and
// are removed in a later cleanup once this page is live.
export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen bg-black">
        <HomeHero />
        <ClientStrip />
        <Offer />
        <TryWhozy />
        <CaseStudies />
        <HowItWorks />
        <AboutMe />
        <Faq />
        <FinalCta />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd()) }}
        />
      </main>
      <SiteFooter />
    </>
  );
}
