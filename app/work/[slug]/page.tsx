import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookButton, SiteFooter, SiteHeader } from "@/components/home/Sections";
import { CASES } from "@/lib/home-content";

// One page per case study, server-rendered, so search engines and AI answer
// engines can quote a single URL for each piece of work.

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return CASES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const c = CASES.find((x) => x.slug === slug);
  if (!c) return {};
  return {
    title: `${c.title} | Case study by Huzair Ahmed Khan`,
    description: c.summary,
    // Without this, the page inherits the homepage canonical from the layout.
    alternates: { canonical: `/work/${c.slug}` },
    openGraph: { title: c.title, description: c.summary, type: "article", url: `/work/${c.slug}` },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const c = CASES.find((x) => x.slug === slug);
  if (!c) notFound();
  const others = CASES.filter((x) => x.slug !== slug);

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen bg-black px-6 py-16 md:px-12 md:py-24">
        <article className="mx-auto max-w-3xl">
          <Link href="/#work" className="text-sm text-gray-400 hover:text-white">
            All work
          </Link>
          <p className="mb-3 mt-8 font-[family-name:var(--font-mono)] text-sm uppercase tracking-widest text-[#BFE600]">
            Case study
          </p>
          <h1 className="mb-4 text-3xl font-bold leading-tight text-white md:text-5xl">{c.title}</h1>
          <p className="mb-10 text-sm text-gray-400">{c.client}</p>
          <p className="mb-12 text-xl leading-relaxed text-gray-200">{c.summary}</p>

          <section aria-labelledby="problem" className="mb-10">
            <h2 id="problem" className="mb-3 text-2xl font-semibold text-white">The problem</h2>
            <p className="text-lg leading-relaxed text-gray-300">{c.problem}</p>
          </section>

          <section aria-labelledby="built" className="mb-10">
            <h2 id="built" className="mb-3 text-2xl font-semibold text-white">What I built</h2>
            <ul className="list-disc space-y-3 pl-5 text-lg leading-relaxed text-gray-300">
              {c.built.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="result" className="mb-10">
            <h2 id="result" className="mb-3 text-2xl font-semibold text-white">The result</h2>
            <p className="text-lg leading-relaxed text-white">{c.result}</p>
          </section>

          <section aria-labelledby="stack" className="mb-16">
            <h2 id="stack" className="mb-3 text-2xl font-semibold text-white">Stack</h2>
            <p className="font-[family-name:var(--font-mono)] text-sm text-gray-400">{c.stack.join(" · ")}</p>
          </section>

          <section aria-labelledby="next" className="rounded-lg border border-[#BFE600]/40 bg-[#0a0a0a] p-8">
            <h2 id="next" className="mb-3 text-2xl font-semibold text-white">Want something like this for your product?</h2>
            <p className="mb-6 text-gray-300">
              I build Claude connectors for software companies and AI agencies, live in 10 days with a demo on day 5.
            </p>
            <BookButton />
          </section>

          <nav aria-label="More case studies" className="mt-16">
            <h2 className="mb-4 text-xl font-semibold text-white">More case studies</h2>
            <ul className="space-y-3">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/work/${o.slug}`} className="text-[#BFE600] underline-offset-4 hover:underline">
                    {o.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
