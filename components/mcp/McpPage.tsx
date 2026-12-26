import Image from "next/image";
import Link from "next/link";
import {
  JJ_BRAIN,
  MCP_COST_PAGE,
  MCP_SAVING_GUIDE,
  MCP_UPDATED,
  MCP_WHAT_GUIDE,
  MCP_WHATSAPP,
  UPWORK_URL,
  type Block,
} from "@/lib/mcp-content";
import { BOOKING_URL } from "@/lib/site";

// Server components only. The copy has to be in the HTML, because several AI
// crawlers do not run JavaScript.

const external = { target: "_blank", rel: "noopener noreferrer" };

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-black grid-bg">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6">
        <Link href="/" className="font-semibold text-white hover:text-[#BFE600]">
          Huzair Ahmed Khan
        </Link>
        <nav aria-label="Site" className="flex gap-6 text-sm font-medium">
          <Link href={MCP_COST_PAGE.path} className="text-white hover:text-[#BFE600]">
            Pricing
          </Link>
          <a href={MCP_WHATSAPP} {...external} className="text-[#BFE600] hover:underline">
            Message me
          </a>
        </nav>
      </header>
      <main id="main-content" className="mx-auto max-w-3xl px-6 pb-24 pt-10 md:pt-16">
        {children}
      </main>
    </div>
  );
}

function Headline({ parts }: { parts: [string, string] }) {
  return (
    <h1 className="mb-8 text-4xl font-bold leading-tight text-white md:text-6xl">
      {parts[0]} <span className="text-[#BFE600]">{parts[1]}</span>
    </h1>
  );
}

function Actions() {
  return (
    <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
      <a
        href={MCP_WHATSAPP}
        {...external}
        className="clip-corner bg-[#BFE600] px-8 py-4 text-lg font-bold text-black transition-colors hover:bg-[#d4f520]"
      >
        Tell me what to connect
      </a>
      <a href={BOOKING_URL} {...external} className="font-medium text-white underline underline-offset-4 hover:text-[#BFE600]">
        Book a 30-minute call
      </a>
      <a href={UPWORK_URL} {...external} className="font-medium text-white underline underline-offset-4 hover:text-[#BFE600]">
        Hire me on Upwork
      </a>
    </div>
  );
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((block) => (
    <section key={block.heading} className="mt-16">
      <h2 className="mb-5 text-2xl font-bold text-white md:text-3xl">{block.heading}</h2>
      <div className="space-y-5 text-lg leading-relaxed text-gray-300">
        {block.paragraphs?.map((text) => <p key={text}>{text}</p>)}
        {block.bullets && (
          <ul className="list-disc space-y-2 pl-5 marker:text-[#BFE600]">
            {block.bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        {block.note && <p>{block.note}</p>}
        {block.sources && (
          <p className="text-base text-gray-400">
            Source:{" "}
            {block.sources.map((source, i) => (
              <span key={source.href}>
                {i > 0 && ", "}
                <a href={source.href} {...external} className="underline underline-offset-4 hover:text-[#BFE600]">
                  {source.label}
                </a>
              </span>
            ))}
          </p>
        )}
      </div>
    </section>
  ));
}

function Updated({ on = MCP_UPDATED }: { on?: string }) {
  const date = new Date(`${on}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
  return (
    <p className="mt-16 border-t border-[#222] pt-6 text-sm text-gray-400">
      Written by Huzair Ahmed Khan. Updated <time dateTime={on}>{date}</time>.
    </p>
  );
}

export function JjBrainPage() {
  return (
    <Shell>
      <Headline parts={JJ_BRAIN.h1} />
      <p className="mb-10 text-xl leading-relaxed text-gray-200">{JJ_BRAIN.lede}</p>
      <Image
        src="/work/jj-brain-connector.webp"
        alt="JJ Brain connected in Claude, with its nine tools listed and sign-in required"
        width={1080}
        height={498}
        priority
        sizes="(max-width: 768px) 100vw, 720px"
        className="h-auto w-full border border-[#222]"
      />
      <Blocks blocks={JJ_BRAIN.blocks} />
      <section className="mt-16">
        <h2 className="mb-5 text-2xl font-bold text-white md:text-3xl">Want this for your own software?</h2>
        <ul className="mb-8 space-y-2 text-lg">
          {[MCP_COST_PAGE, MCP_WHAT_GUIDE, MCP_SAVING_GUIDE].map((page) => (
            <li key={page.path}>
              <Link href={page.path} className="text-[#BFE600] underline underline-offset-4">
                {page.name}
              </Link>
            </li>
          ))}
        </ul>
        <Actions />
      </section>
      <Updated />
    </Shell>
  );
}
