// Copy for the MCP pages: /mcp-server-developer, /mcp-apps-developer, /mcp-server-cost,
// /do-i-need-an-mcp-server, /work/jj-brain. The guides /what-is-an-mcp-server,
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

export const MCP_SERVER_PAGE: ServicePage = {
  path: "/mcp-server-developer",
  updated: "2026-12-26",
  name: "MCP server development",
  metaTitle: "MCP Server Developer for Hire | Huzair Ahmed Khan",
  description:
    `I'm Huzair Ahmed Khan, an MCP server developer. I connect your software to Claude and ChatGPT, with sign-in and permissions. Prices start at ${PRICE}.`,
  priceFrom: MCP_SERVER_PRICE_FROM,
  h1: ["MCP server developer", "for Claude and ChatGPT"],
  lede:
    `I'm Huzair Ahmed Khan, a freelance MCP server developer in Lahore, Pakistan, working remotely with teams abroad. I connect your software to Claude and ChatGPT, so people can ask about their own data and act on it from the chat. Prices start at ${PRICE} for a small read-only server. A server with 6 to 8 tools is ${FULL_SERVER_PRICE}, with a working demo on day 5, and it is live in 21 days.`,
  blocks: [
    {
      heading: "What you get in 21 days",
      bullets: [
        "An MCP server with 6 to 8 tools, chosen from the questions your users ask most",
        "Sign-in with each person's own account, through OAuth or Microsoft Entra",
        "A draft to approve before anything is written back to your product",
        "A log of every change and who made it",
        "Hosting in your cloud, with the code and the IP in your name",
        "Two weeks of feedback and improvements after it goes live",
      ],
      note: "To start I need a test account and a 30-minute call.",
    },
    {
      heading: "How I design an MCP server",
      paragraphs: [
        "Most of the work is deciding what the AI may do. Wrapping every API endpoint as a tool gives the model dozens of similar choices, and it often picks the wrong one. I start from the ten questions your users would type, then build the smallest set of tools that answers them.",
        "Permissions live in the server, because a prompt can be talked around. The server checks who is signed in on every call and returns only what that person may see. Tools that change data show a draft first and save on the second call, after a yes.",
      ],
    },
  ],
  faq: [
    {
      q: "What does an MCP server developer do?",
      a: "An MCP server developer builds the connection between an AI app and your software. MCP, the Model Context Protocol, is an open standard. The server lists the tools an AI may use, checks who is asking, gets the data from your product and returns the answer.",
    },
    {
      q: "Will one MCP server work in both Claude and ChatGPT?",
      a: "Yes. Both support MCP, so one remote server can serve both. Sign-in and setup differ a little in each app, so I test the server in every app you name before launch.",
    },
    {
      q: "How much does a custom MCP server cost?",
      a: `A small read-only server with up to 5 tools for one product is ${PRICE}. A server with 6 to 8 tools, user sign-in and approvals is ${FULL_SERVER_PRICE}. An MCP App with up to 3 screens is ${MCP_APP_PRICE}. You get one fixed price in writing before work starts.`,
    },
    {
      q: "How long does it take to build an MCP server?",
      a: "10 days for a small read-only server, and 21 days for 6 to 8 tools on one product. If your product has no API, I check how to reach the data first and confirm the date on the call. With the bigger server, you try a working demo in Claude on day 5.",
    },
    {
      q: "We have no public API. Can you still build one?",
      a: "Often, yes. JJ Brain works on SharePoint through Microsoft Graph, with no product API behind it. A database or an internal service can work too. I check this on the first call.",
    },
  ],
};

export const MCP_APPS_PAGE: ServicePage = {
  path: "/mcp-apps-developer",
  updated: "2026-12-26",
  name: "MCP App development",
  metaTitle: "MCP Apps Developer for Claude and ChatGPT | Huzair Ahmed Khan",
  description:
    "I build MCP Apps: your product's own screens, opening inside Claude and ChatGPT. What an MCP App is, when you need one, and how I build it.",
  h1: ["MCP Apps developer", "for screens inside the chat"],
  lede:
    "I'm Huzair Ahmed Khan, a freelance MCP Apps developer for Claude and ChatGPT, working remotely from Lahore, Pakistan. An MCP App is an MCP server that also sends a screen. When someone asks about their orders, they get your order table in the conversation and can click it, where a plain server would return text.",
  blocks: [
    {
      heading: "When a screen is worth building",
      paragraphs: [
        "Start with the server. Many questions need one line of text, and a screen slows them down. A screen earns its cost when people have to compare, pick or check something before they say yes.",
      ],
      bullets: [
        "Choosing one item from many, such as a product, a time slot or a customer",
        "Reading a chart or a table with more than a few rows",
        "Checking a draft order or plan, then approving it with a button",
        "Filling in a form that would take six messages to type",
      ],
    },
    {
      heading: "How I build an MCP App",
      paragraphs: [
        "The server comes first, with sign-in, permissions and tools that work as plain text. Then I add a screen to the tools that need one. MCP Apps are an official extension of the protocol: a tool points to an HTML page, and Claude or ChatGPT shows it in a sandboxed frame. An app without support for screens still gets the text answer.",
        "My production MCP work so far is JJ Brain, a server that 11 department heads use in Claude. It answers in text. The sign-in, permissions and approval steps behind it are the same ones an MCP App needs.",
      ],
    },
  ],
  faq: [
    {
      q: "What is an MCP App?",
      a: "An MCP App is an MCP server whose tools can return an interactive screen, such as a table, chart or form. The screen opens inside the conversation in Claude, ChatGPT and other apps that support the MCP Apps extension.",
    },
    {
      q: "What is the difference between an MCP server and an MCP App?",
      a: "An MCP server gives an AI app tools and data, and the answer comes back as text. An MCP App adds your own screen to those tools. Every MCP App has an MCP server underneath.",
    },
    {
      q: "Which AI apps can show an MCP App?",
      a: "Claude on web and desktop, ChatGPT, Visual Studio Code and Goose were named in the official launch in January 2026. Support changes, so I test in the apps your users have.",
    },
    {
      q: "We already have an MCP server. Can you add screens to it?",
      a: "Yes. The existing tools stay, and the ones that need a screen get one. I review the sign-in and permissions first, because a button makes it easier to change data.",
    },
    {
      q: "How long does an MCP App take?",
      a: `30 days for a server with up to 3 screens. Prices start ${MCP_APP_PRICE}. It takes longer than a server alone, because the screens need design and testing in each AI app.`,
    },
  ],
};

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

// Claude's connector rules were read in Anthropic's own docs on 2026-12-26 (linked
// on the page). Read them again before changing the date.
export const MCP_NEED_PAGE: ServicePage = {
  path: "/do-i-need-an-mcp-server",
  name: "Do you need an MCP server?",
  metaTitle: "Do I Need an MCP Server? How to Decide | Huzair Ahmed Khan",
  description:
    "You need your own MCP server when people want your product or data in Claude or ChatGPT and no ready connector does the job. How to check, with examples.",
  h1: ["Do you need an MCP server?", "Often you don't"],
  lede:
    "You need your own MCP server when people want to use your product or your company's data from Claude or ChatGPT, and no ready-made connector does the job. If a connector already exists, try that first. I'm Huzair Ahmed Khan and I build MCP servers. This is how I would check before paying anyone, me included.",
  blocks: [
    {
      heading: "When you don't need your own MCP server",
      bullets: [
        "A connector already exists. Search the directory in Claude or ChatGPT for the tool you use. Microsoft 365 is one example: Claude's own connector searches SharePoint, Outlook and Teams, and it can change files if your admin allows it.",
        "The steps never change. If a new order should always create an invoice, an automation in Zapier, Make or n8n is usually simpler and cheaper.",
        "The AI lives only inside your own app. Your app can call your own code directly, with no MCP in between.",
        "Nobody has asked for it. Ask five customers what they would want to do from Claude or ChatGPT. If they have no answer, wait.",
      ],
      sources: [
        { label: "What Claude's Microsoft 365 connector can do", href: "https://claude.com/docs/connectors/microsoft/365" },
      ],
    },
    {
      heading: "When you do need one",
      bullets: [
        "You sell software, and customers want to use it from Claude or ChatGPT. One MCP server can serve both apps.",
        "Your data sits in a system no connector covers, such as an internal tool, a private API or an older database.",
        "A connector exists but knows nothing about your rules: who may see what, which fields are required, and who has to approve a change.",
      ],
    },
    {
      heading: "An example: SharePoint has a connector, and JJ Brain still has a job",
      paragraphs: [
        "I built JJ Brain for Johnny & Jugnu, a restaurant chain with 7 branches. It saves to SharePoint, which Claude can already search with the ready-made connector.",
        "The ready connector works with files. JJ Brain works with plans. A department head describes the work, Claude drafts a plan with owners and deadlines, and the server saves it after the head says yes. Each person sees only what their role allows. If the company had only wanted to find documents, the ready connector would have been the right answer.",
      ],
    },
    {
      heading: "What to check before you pay for one",
      bullets: [
        "Can the AI app reach your system? Claude connects from Anthropic's cloud, so the server needs a public HTTPS address. A server behind a VPN won't connect unless you let Anthropic's addresses through your firewall or, on an Enterprise plan, use a tunnel.",
        "Which Claude plan do people have? Custom connectors work on every plan, and a Free account can add one. On Team and Enterprise plans, someone with owner or connector rights has to add it for everyone.",
        "Do you have an API with documentation? If not, reaching the data is the first piece of work, and often the biggest.",
        "Which ten questions will people ask? Write them down. If you can't get to ten, the project is probably too early.",
      ],
      sources: [
        {
          label: "Anthropic's guide to custom connectors",
          href: "https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp",
        },
      ],
    },
  ],
  faq: [
    {
      q: "We already have an API. Do we still need an MCP server?",
      a: "Only if you want AI apps to use it. Claude and ChatGPT need to know which actions exist, when to use each one and who is asking. An MCP server tells them that, and calls the API you already have.",
    },
    {
      q: "Can Claude connect to a database on our own network?",
      a: "Yes, through an MCP server that can reach the database. The usual setup is read-only access to a few approved tables or views. Claude talks to the server and never gets the database password.",
    },
    {
      q: "Do we have to be listed in the Claude or ChatGPT directory?",
      a: "No. Your team or your customers can add a custom server by its web address. A listing helps when you want strangers to find your product, and each directory reviews the server before it appears.",
    },
  ],
  updated: "2026-12-26",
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

export const SERVICE_PAGES = [MCP_SERVER_PAGE, MCP_APPS_PAGE];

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
