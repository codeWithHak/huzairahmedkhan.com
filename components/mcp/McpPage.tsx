import Image from "next/image";
import Link from "next/link";
import {
  JJ_BRAIN,
  MCP_COST_PAGE,
  MCP_NEED_PAGE,
  MCP_SAAS_GUIDE,
  MCP_SAVING_GUIDE,
  MCP_TOOLS_GUIDE,
  MCP_UPDATED,
  MCP_WHAT_GUIDE,
  MCP_WHATSAPP,
  SERVICE_PAGES,
  UPWORK_URL,
  type Block,
  type Faq,
  type ServicePage,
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
        <a href={MCP_WHATSAPP} {...external} className="text-sm font-medium text-[#BFE600] hover:underline">
          Message me
        </a>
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

function Questions({ faq }: { faq: Faq[] }) {
  return (
    <section className="mt-16">
      <h2 className="mb-8 text-2xl font-bold text-white md:text-3xl">Questions people ask</h2>
      <dl className="space-y-8">
        {faq.map((item) => (
          <div key={item.q}>
            <dt className="mb-2 text-lg font-semibold text-white">{item.q}</dt>
            <dd className="text-lg leading-relaxed text-gray-300">{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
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

export function McpServicePage({ page }: { page: ServicePage }) {
  const other = SERVICE_PAGES.find((p) => p.path !== page.path);
  return (
    <Shell>
      <Headline parts={page.h1} />
      <p className="mb-10 text-xl leading-relaxed text-gray-200">{page.lede}</p>
      <Actions />

      <section className="mt-16">
        <h2 className="mb-5 text-2xl font-bold text-white md:text-3xl">
          In production: 11 department heads plan their work in Claude
        </h2>
        <p className="text-lg leading-relaxed text-gray-300">
          I built JJ Brain, an MCP server that connects Claude to SharePoint at Johnny &amp; Jugnu, a
          restaurant chain with 7 branches. Everyone signs in with Microsoft and sees only what their
          role allows.{" "}
          <Link href={JJ_BRAIN.path} className="text-[#BFE600] underline underline-offset-4">
            Read the JJ Brain case study
          </Link>
          .
        </p>
      </section>

      <Blocks blocks={page.blocks} />

      <Questions faq={page.faq} />

      <section className="mt-16">
        <h2 className="mb-5 text-2xl font-bold text-white md:text-3xl">Tell me what you want to connect</h2>
        <p className="mb-8 text-lg leading-relaxed text-gray-300">
          Send the product and one question your users should be able to ask it. I&apos;ll tell you
          whether MCP fits.
          {other && (
            <>
              {" "}
              You can also read about{" "}
              <Link href={other.path} className="text-[#BFE600] underline underline-offset-4">
                {other.name}
              </Link>{" "}
              or see{" "}
              <Link href={MCP_COST_PAGE.path} className="text-[#BFE600] underline underline-offset-4">
                what an MCP server costs
              </Link>
              . Not sure yet?{" "}
              <Link href={MCP_NEED_PAGE.path} className="text-[#BFE600] underline underline-offset-4">
                Check if you need one
              </Link>
              .
            </>
          )}
        </p>
        <Actions />
      </section>
      <Updated />
    </Shell>
  );
}

export function McpCostPage() {
  const page = MCP_COST_PAGE;
  return (
    <Shell>
      <Headline parts={page.h1} />
      <p className="mb-10 text-xl leading-relaxed text-gray-200">{page.lede}</p>
      <Actions />
      <Blocks blocks={page.blocks} />
      <Questions faq={page.faq} />
      <section className="mt-16">
        <h2 className="mb-5 text-2xl font-bold text-white md:text-3xl">Get a fixed price for yours</h2>
        <p className="mb-8 text-lg leading-relaxed text-gray-300">
          Send the product and one question your users should be able to ask it. You can also read about{" "}
          {SERVICE_PAGES.map((service, i) => (
            <span key={service.path}>
              {i > 0 && " and "}
              <Link href={service.path} className="text-[#BFE600] underline underline-offset-4">
                {service.name}
              </Link>
            </span>
          ))}
          , see{" "}
          <Link href={MCP_SAAS_GUIDE.path} className="text-[#BFE600] underline underline-offset-4">
            if your SaaS should have a server
          </Link>
          ,{" "}
          <Link href={MCP_WHAT_GUIDE.path} className="text-[#BFE600] underline underline-offset-4">
            what an MCP server is
          </Link>
          ,{" "}
          <Link href={MCP_TOOLS_GUIDE.path} className="text-[#BFE600] underline underline-offset-4">
            which tools to build first
          </Link>
          , or{" "}
          <Link href={MCP_SAVING_GUIDE.path} className="text-[#BFE600] underline underline-offset-4">
            how to stop AI from saving wrong data
          </Link>
          .
        </p>
        <Actions />
      </section>
      <Updated />
    </Shell>
  );
}

export function McpNeedPage() {
  const page = MCP_NEED_PAGE;
  const link = "text-[#BFE600] underline underline-offset-4";
  return (
    <Shell>
      <Headline parts={page.h1} />
      <p className="mb-10 text-xl leading-relaxed text-gray-200">{page.lede}</p>
      <Blocks blocks={page.blocks} />
      <Questions faq={page.faq} />
      <section className="mt-16">
        <h2 className="mb-5 text-2xl font-bold text-white md:text-3xl">Still not sure? Ask me</h2>
        <p className="mb-8 text-lg leading-relaxed text-gray-300">
          Send me the product and one question people should be able to ask it. If a ready connector
          does the job, I&apos;ll tell you which one. If you sell software, start with{" "}
          <Link href={MCP_SAAS_GUIDE.path} className={link}>
            should your SaaS have an MCP server
          </Link>
          . You can also read{" "}
          <Link href={MCP_WHAT_GUIDE.path} className={link}>
            what an MCP server is
          </Link>
          ,{" "}
          <Link href={MCP_COST_PAGE.path} className={link}>
            what an MCP server costs
          </Link>
          ,{" "}
          <Link href={MCP_TOOLS_GUIDE.path} className={link}>
            which tools to build first
          </Link>
          ,{" "}
          <Link href={SERVICE_PAGES[0].path} className={link}>
            how I build one
          </Link>{" "}
          or the{" "}
          <Link href={JJ_BRAIN.path} className={link}>
            JJ Brain case study
          </Link>
          .
        </p>
        <Actions />
      </section>
      <Updated on={page.updated} />
    </Shell>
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
          {SERVICE_PAGES.map((page) => (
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
