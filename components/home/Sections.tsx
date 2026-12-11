import Image from "next/image";
import Link from "next/link";
import Whozy from "@/components/home/Whozy";
import {
  ABOUT,
  BOOKING_HREF,
  BOOKING_IS_CALENDAR,
  CASES,
  CLIENTS,
  FAQ,
  HERO,
  MORE_WORK,
  OFFER,
  SITE,
  STEPS,
} from "@/lib/home-content";

// Server components only: no client JS, no animation libraries, so the page
// stays fast on mobile. One h1, an h2 per section, an h3 per item.

const bookingProps = BOOKING_IS_CALENDAR
  ? { href: BOOKING_HREF }
  : { href: BOOKING_HREF, target: "_blank", rel: "noopener noreferrer" };

export function BookButton({ label = "Book a 20-minute call" }: { label?: string }) {
  return (
    <a
      {...bookingProps}
      data-cta="book-call"
      className="inline-flex items-center justify-center rounded-md bg-[#BFE600] px-6 py-3 text-base font-semibold text-black transition-colors hover:bg-[#d4ff1a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BFE600]"
    >
      {label}
    </a>
  );
}

function SectionHeading({ id, kicker, title }: { id: string; kicker: string; title: string }) {
  return (
    <div className="mb-10">
      <p className="mb-3 font-[family-name:var(--font-mono)] text-sm uppercase tracking-widest text-[#BFE600]">
        {kicker}
      </p>
      <h2 id={id} className="text-3xl font-bold text-white md:text-4xl">
        {title}
      </h2>
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#1a1a1a] bg-black/85 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4 md:px-12"
      >
        <Link href="/" className="font-[family-name:var(--font-sans)] text-lg font-bold text-white">
          Huzair Ahmed Khan
        </Link>
        <div className="flex items-center gap-6 text-sm text-gray-300">
          <Link href="/#offer" className="hidden hover:text-white sm:inline">Offer</Link>
          <Link href="/#work" className="hidden hover:text-white sm:inline">Work</Link>
          <Link href="/#faq" className="hidden hover:text-white sm:inline">FAQ</Link>
          <a
            {...bookingProps}
            data-cta="book-call-nav"
            className="rounded-md border border-[#BFE600] px-4 py-2 font-medium text-[#BFE600] hover:bg-[#BFE600] hover:text-black"
          >
            Book a call
          </a>
        </div>
      </nav>
    </header>
  );
}

export function HomeHero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="px-6 pb-16 pt-16 md:px-12 md:pt-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="mb-5 font-[family-name:var(--font-mono)] text-sm uppercase tracking-widest text-[#BFE600]">
            {HERO.eyebrow}
          </p>
          <h1 id="hero-title" className="mb-6 text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl">
            {HERO.title}
          </h1>
          <p className="mb-8 max-w-xl text-lg leading-relaxed text-gray-300 md:text-xl">{HERO.lede}</p>
          <div className="flex flex-wrap items-center gap-4">
            <BookButton />
            <a href="#work" className="px-2 py-3 text-base font-medium text-white underline-offset-4 hover:underline">
              See the work
            </a>
          </div>
          <p className="mt-8 text-sm text-gray-400">
            {SITE.name}, {SITE.role}. {SITE.city}. Works remotely with teams abroad.
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-sm">
          <Image
            src="/home/portrait.webp"
            alt="Huzair Ahmed Khan"
            width={900}
            height={1194}
            priority
            sizes="(min-width: 768px) 384px, 90vw"
            className="h-auto w-full rounded-lg border border-[#222]"
          />
        </div>
      </div>
    </section>
  );
}

export function ClientStrip() {
  return (
    <section aria-label="Teams I have built for" className="border-y border-[#1a1a1a] px-6 py-8 md:px-12">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-10 gap-y-3">
        <p className="text-sm text-gray-400">Built for</p>
        <ul className="flex flex-wrap gap-x-10 gap-y-3">
          {CLIENTS.map((c) => (
            <li key={c} className="text-base font-semibold text-gray-200">
              {c}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Offer() {
  return (
    <section aria-labelledby="offer-title" className="scroll-mt-20 px-6 py-20 md:px-12" id="offer">
      <div className="mx-auto max-w-6xl">
        <SectionHeading id="offer-title" kicker="The offer" title={OFFER.name} />
        <p className="mb-10 max-w-3xl text-lg leading-relaxed text-gray-300">{OFFER.summary}</p>
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr]">
          <div className="rounded-lg border border-[#222] bg-[#0a0a0a] p-8">
            <h3 className="mb-5 text-xl font-semibold text-white">What you get</h3>
            <ul className="space-y-3">
              {OFFER.includes.map((item) => (
                <li key={item} className="flex gap-3 leading-relaxed text-gray-300">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#BFE600]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-6 rounded-lg border border-[#222] bg-[#0a0a0a] p-8">
            <div>
              <h3 className="mb-4 text-xl font-semibold text-white">What I need from you</h3>
              <ul className="space-y-2 text-gray-300">
                {OFFER.needs.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-2 text-xl font-semibold text-white">How you pay</h3>
              <p className="text-gray-300">{OFFER.payment}</p>
            </div>
            <div className="mt-auto">
              <BookButton label="Talk about your connector" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TryWhozy() {
  return (
    <section aria-labelledby="whozy-title" className="scroll-mt-20 px-6 py-20 md:px-12" id="sketch">
      <div className="mx-auto max-w-3xl">
        <SectionHeading id="whozy-title" kicker="Try it" title="See what your connector could do" />
        <p className="mb-8 text-lg leading-relaxed text-gray-300">
          Tell Whozy about your product. It sketches the tools your customers could use from inside Claude, and the one
          question I&apos;d ask before we start.
        </p>
        <Whozy />
      </div>
    </section>
  );
}

export function CaseStudies() {
  return (
    <section aria-labelledby="work-title" className="scroll-mt-20 px-6 py-20 md:px-12" id="work">
      <div className="mx-auto max-w-6xl">
        <SectionHeading id="work-title" kicker="Work" title="Systems running in real businesses" />
        <div className="space-y-8">
          {CASES.map((c) => (
            <article
              key={c.slug}
              id={c.slug}
              aria-labelledby={`${c.slug}-title`}
              className="scroll-mt-20 rounded-lg border border-[#222] bg-[#0a0a0a] p-8"
            >
              <p className="mb-2 text-sm text-gray-400">{c.client}</p>
              <h3 id={`${c.slug}-title`} className="mb-5 text-2xl font-semibold text-white">
                {c.title}
              </h3>
              <div className="grid gap-8 md:grid-cols-3">
                <div>
                  <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#BFE600]">The problem</h4>
                  <p className="leading-relaxed text-gray-300">{c.problem}</p>
                </div>
                <div>
                  <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#BFE600]">What I built</h4>
                  <ul className="list-disc space-y-2 pl-5 leading-relaxed text-gray-300">
                    {c.built.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#BFE600]">The result</h4>
                  <p className="leading-relaxed text-white">{c.result}</p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <p className="font-[family-name:var(--font-mono)] text-xs text-gray-500">{c.stack.join(" · ")}</p>
                <Link
                  href={`/work/${c.slug}`}
                  className="text-sm font-medium text-[#BFE600] underline-offset-4 hover:underline"
                >
                  Read the case study<span className="sr-only">: {c.title}</span>
                </Link>
              </div>
            </article>
          ))}
        </div>

        <h3 className="mb-4 mt-14 text-xl font-semibold text-white">More work</h3>
        <ul className="divide-y divide-[#1a1a1a] border-y border-[#1a1a1a]">
          {MORE_WORK.map((m) => (
            <li key={m.what} className="grid gap-1 py-4 md:grid-cols-[10rem_1fr_1fr] md:gap-6">
              <span className="font-semibold text-gray-200">{m.who}</span>
              <span className="text-gray-300">{m.what}</span>
              <span className="text-[#BFE600]">{m.result}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="scroll-mt-20 px-6 py-20 md:px-12" id="how">
      <div className="mx-auto max-w-6xl">
        <SectionHeading id="how-title" kicker="How it works" title="Ten days, with a demo halfway" />
        <ol className="grid gap-6 md:grid-cols-5">
          {STEPS.map((s) => (
            <li key={s.title} className="rounded-lg border border-[#222] bg-[#0a0a0a] p-6">
              <p className="mb-2 font-[family-name:var(--font-mono)] text-xs uppercase tracking-widest text-[#BFE600]">
                {s.when}
              </p>
              <h3 className="mb-2 text-lg font-semibold text-white">{s.title}</h3>
              <p className="text-sm leading-relaxed text-gray-300">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function AboutMe() {
  return (
    <section aria-labelledby="about-title" className="scroll-mt-20 px-6 py-20 md:px-12" id="about">
      <div className="mx-auto max-w-3xl">
        <SectionHeading id="about-title" kicker="About" title="Who you'd be working with" />
        <div className="space-y-5 text-lg leading-relaxed text-gray-300">
          {ABOUT.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="scroll-mt-20 px-6 py-20 md:px-12" id="faq">
      <div className="mx-auto max-w-3xl">
        <SectionHeading id="faq-title" kicker="FAQ" title="Questions buyers ask" />
        <div className="divide-y divide-[#1a1a1a] border-y border-[#1a1a1a]">
          {FAQ.map((f) => (
            <div key={f.q} className="py-6">
              <h3 className="mb-2 text-lg font-semibold text-white">{f.q}</h3>
              <p className="leading-relaxed text-gray-300">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="px-6 py-24 md:px-12">
      <div className="mx-auto max-w-3xl rounded-lg border border-[#BFE600]/40 bg-[#0a0a0a] p-10 text-center">
        <h2 id="cta-title" className="mb-4 text-3xl font-bold text-white md:text-4xl">
          Want your product inside Claude?
        </h2>
        <p className="mb-8 text-lg text-gray-300">
          Tell me what your users ask most. I&apos;ll tell you on the call what the connector would do and whether 10 days is realistic.
        </p>
        <BookButton />
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-[#1a1a1a] px-6 py-10 md:px-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 text-sm text-gray-400 md:flex-row md:items-center md:justify-between">
        <p>
          {SITE.name}, {SITE.role}. {SITE.city}.
        </p>
        <ul className="flex flex-wrap gap-6">
          <li><a href={SITE.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white">LinkedIn</a></li>
          <li><a href={SITE.github} target="_blank" rel="noopener noreferrer" className="hover:text-white">GitHub</a></li>
          <li><a href={SITE.upwork} target="_blank" rel="noopener noreferrer" className="hover:text-white">Upwork</a></li>
          <li><Link href="/projects" className="hover:text-white">Earlier projects</Link></li>
        </ul>
      </div>
    </footer>
  );
}
