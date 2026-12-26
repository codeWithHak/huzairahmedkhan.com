// Copy for /work/jj-brain, and the title, address and summary of /mcp-server-cost. The guides /what-is-an-mcp-server,
// /which-mcp-tools-to-build-first, /how-to-stop-ai-from-saving-wrong-data and
// /should-your-saas-have-an-mcp-server keep their text in content/ and only the title, address
// and summary here.
// The pages, the JSON-LD, the sitemap and llms.txt all read from here, so the
// markup never says more than the page shows.
//
// Facts about JJ Brain match the portfolio piece already public on Upwork.
// Do not add a price, client or number here without Huzair's word.

export type Faq = { q: string; a: string };
export type Block = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  note?: string;
  /** Pages the block relies on, linked under it. */
  sources?: { label: string; href: string }[];
};

export type ServicePage = {
  path: string;
  /** Name used in links, breadcrumbs and the Service markup. */
  name: string;
  metaTitle: string;
  description: string;
  /** The headline in two parts. The second part is set in lime. */
  h1: [string, string];
  /** Answer-first paragraph, readable on its own when an AI search quotes it. */
  lede: string;
  blocks: Block[];
  faq: Faq[];
  /** Starting price in US dollars, for the Offer markup. */
  priceFrom?: number;
  /** When this page last changed, if it is not MCP_UPDATED. */
  updated?: string;
};

export const MCP_UPDATED = "2026-12-25";

/** The three packages, agreed with Huzair on 2026-12-26. Days are calendar days.
 *  $999: read-only, up to 5 tools, 10 days. $1,990: 6 to 8 tools, sign-in and
 *  approvals, 21 days. $3,490: MCP App with up to 3 screens, 30 days. */
export const MCP_SERVER_PRICE_FROM = 999;
const PRICE = `$${MCP_SERVER_PRICE_FROM}`;
const FULL_SERVER_PRICE = "from $1,990";
const MCP_APP_PRICE = "from $3,490";

/** Shown on /mcp-server-cost and in its data for search engines. */
export const PACKAGES = [
  { name: "Starter", price: 999, fixed: true, days: 10, includes: "Up to 5 tools that only read data, for one product. One shared key for your team. Tested in Claude." },
  { name: "Server", price: 1990, fixed: false, days: 21, includes: "6 to 8 tools that read and change data. Each user signs in, and every change needs a yes. Tested in Claude and ChatGPT." },
  { name: "MCP App", price: 3490, fixed: false, days: 30, includes: "Everything in Server, plus up to 3 screens inside the chat and the files to apply to the Claude and ChatGPT directories." },
];

export const MCP_WHATSAPP = `https://wa.me/923313391666?text=${encodeURIComponent(
  "Hi Huzair, I found your site. I need an MCP server for our product.",
)}`;
export const UPWORK_URL = "https://www.upwork.com/freelancers/~01655224ec78cdc162";

// Prices. The text is in content/mcp-server-cost.html; keep it, PACKAGES and the questions here the same.
export const MCP_COST_PAGE = {
  path: "/mcp-server-cost",
  name: "What an MCP server costs",
  metaTitle: "How Much Does an MCP Server Cost? Prices From $999",
  description:
    "A small read-only MCP server is $999. A server with sign-in and 6 to 8 tools is from $1,990. An MCP App with your own screens is from $3,490. See what each includes.",
  lede:
    `A small read-only MCP server is ${PRICE}, live in 10 days. A server with 6 to 8 tools, user sign-in and approvals is ${FULL_SERVER_PRICE}, live in 21 days. An MCP App with up to 3 screens is ${MCP_APP_PRICE}, live in 30 days. You get one fixed price in writing before work starts.`,
  image: "/home/guides/pricing/og.jpg",
  updated: "2026-12-26",
  faq: [
    {
      q: "What do I pay after launch?",
      a: "You pay for hosting in your own cloud account. Each person’s Claude or ChatGPT plan normally covers the AI use. If your API changes later, the tools that use it need a change too.",
    },
    {
      q: "We have no API. Can you still build it?",
      a: "Often, yes. I can use your app’s private API or your database. I check this on the first call.",
    },
    {
      q: "Why can’t customers use Starter?",
      a: "Starter has one shared key, so the server can’t tell people apart. That is fine for your own team. Your customers need their own sign-in, and that comes with Server.",
    },
  ] as Faq[],
};

// Guide with its own drawings. The text is in content/what-is-an-mcp-server.html.
export const MCP_WHAT_GUIDE = {
  path: "/what-is-an-mcp-server",
  name: "What is an MCP server?",
  metaTitle: "What Is an MCP Server? A Guide for Product Owners",
  description:
    "An MCP server is a small program that lets Claude and ChatGPT use your product. See one question go through it, what you decide, and how people connect it.",
  h1: ["What is an MCP server?", "A service window for AI."] as [string, string],
  lede:
    "An MCP server is a small program that lets AI apps such as Claude and ChatGPT use your product. It checks who is asking, gets the answer from your product and sends it back.",
  image: "/home/guides/what-is/og.jpg",
  updated: "2026-12-26",
};

// Guide with its own drawings. The text is in content/how-to-stop-ai-from-saving-wrong-data.html.
export const MCP_SAVING_GUIDE = {
  path: "/how-to-stop-ai-from-saving-wrong-data",
  name: "How to stop AI from saving wrong data",
  metaTitle: "How to Stop AI From Saving Wrong Data in Your Product",
  description:
    "Make the AI show a draft, save only after a yes, and let your MCP server refuse the rest. Five common mistakes, a check for each one, and a prompt to test it.",
  h1: ["How to stop AI from saving wrong data.", "Let it write in pencil."] as [string, string],
  lede:
    "Don't let the AI save on the first try. Make it show a short draft. Save only after a person says yes. Then let your server refuse anything that doesn't match that draft.",
  image: "/home/guides/safe-saving/og.jpg",
  updated: "2026-12-26",
};

// Guide with its own drawings. The text is in content/should-your-saas-have-an-mcp-server.html.
export const MCP_SAAS_GUIDE = {
  path: "/should-your-saas-have-an-mcp-server",
  name: "Should your SaaS have an MCP server?",
  metaTitle: "Should Your SaaS Have an MCP Server? How to Decide",
  description:
    "Yes, if customers already copy your data into Claude or ChatGPT. Five things to count, real results, a small calculator and a prompt to help you decide.",
  h1: ["Should your SaaS have an MCP server?", "Count who is waiting."] as [string, string],
  lede:
    "Yes, if your customers already carry your data into Claude or ChatGPT by hand. Then start with a small, read-only server. If nobody does that, wait and count again in three months.",
  image: "/home/guides/saas/og.jpg",
  updated: "2026-12-26",
};

// Guide with its own drawings. The text is in content/which-mcp-tools-to-build-first.html.
// Huzair approved the JJ Brain dates and facts in it on 2026-12-26.
export const MCP_TOOLS_GUIDE = {
  path: "/which-mcp-tools-to-build-first",
  name: "Which MCP tools to build first",
  metaTitle: "Which MCP Tools Should You Build First? | Huzair Ahmed Khan",
  description:
    "Start with about five tools, chosen from the questions your users already ask. How to pick, name and test them, with a real example and a prompt to copy.",
  h1: ["Which MCP tools should you build first?", "Start with about five."] as [string, string],
  lede:
    "Start with about five tools. Choose them from the questions your users already ask, not from your API. Add the next tool when a real user gets stuck.",
  image: "/home/guides/tools-first/og.jpg",
  updated: "2026-12-26",
};

export const JJ_BRAIN = {
  path: "/work/jj-brain",
  name: "JJ Brain",
  metaTitle: "JJ Brain: an MCP Server Used by 11 Departments | Huzair Ahmed Khan",
  h1: ["An MCP server that 11 department heads", "use from Claude"] as [string, string],
  description:
    "Case study: JJ Brain, an MCP server that connects Claude to SharePoint for Johnny & Jugnu, with Microsoft sign-in, role-based access and approvals.",
  lede:
    "JJ Brain is an MCP server that connects Claude to SharePoint at Johnny & Jugnu, a restaurant chain in Pakistan with 7 branches. The heads of all 11 departments plan their work in it from their own Claude accounts. I designed and built it alone, as the company's forward deployed AI engineer.",
  blocks: [
    {
      heading: "What the company needed",
      paragraphs: [
        "Each department head needed a simple way to turn a plan into tracked work, with an owner and a deadline for every step.",
      ],
    },
    {
      heading: "What I built",
      paragraphs: [
        "A head describes the work to Claude in plain words. Claude drafts the plan with owners and deadlines, the head approves it, and the server saves it to SharePoint.",
      ],
      bullets: [
        "Nine tools: they start a piece of work, add tasks, update a task, record a value, show progress and find a person",
        "Microsoft sign-in, so each person sees only what their role allows",
        "A draft before every save, and a record of who made each change",
      ],
    },
    {
      heading: "What it runs on",
      paragraphs: [
        "Python and FastMCP for the server, Microsoft Graph for SharePoint, and Microsoft Entra ID for sign-in. People add it to Claude as a custom connector.",
      ],
    },
  ] as Block[],
};
