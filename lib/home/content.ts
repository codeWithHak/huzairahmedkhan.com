// Every claim on the homepage lives here, so a fact is changed in one place.
// Do not add a number, client, price or quote without Huzair's word.

import { MCP_SERVER_PRICE_FROM } from "@/lib/mcp-content";

export const BOOKING_URL = "https://cal.com/huzair/mcp-intro-call"; // 30 minutes, Google Meet
export const WHATSAPP_NUMBER = "923313391666";
export const WHATSAPP_HELLO = "Hi Huzair, I found your site. I'd like to talk about an MCP App for our product.";

// The live MCP server behind the app on the page, and Claude's own "add custom connector" screen with it filled in.
export const MCP_URL = "https://www.huzair.si/mcp";
export const ADD_TO_CLAUDE_URL = `https://claude.ai/customize/connectors?${new URLSearchParams({
  modal: "add-custom-connector",
  connectorName: "Huzair's demo app",
  connectorUrl: MCP_URL,
})}`;

export const LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/huzair-ahmed-khan/" },
  { label: "GitHub", href: "https://github.com/codeWithHak" },
  { label: "Upwork", href: "https://www.upwork.com/freelancers/~01655224ec78cdc162" },
];

// The three pages that go deeper, for people and for search.
export const PAGES = [
  { label: "MCP server development", href: "/mcp-server-developer" },
  { label: "MCP App development", href: "/mcp-apps-developer" },
  { label: "What an MCP server costs", href: "/mcp-server-cost" },
  { label: "JJ Brain case study", href: "/work/jj-brain" },
];

export const REACH = {
  value: 1.2,
  unit: "billion",
  line: "weekly users you can reach through ChatGPT.",
  source: "OpenAI, September 2026",
  href: "https://openai.com/index/devday-2026-recap/",
};

// Names that already work inside Claude or ChatGPT (connector directories, December 2026).
export const ALREADY_IN = ["Salesforce", "HubSpot", "Shopify"];

// For the smallest build, a read-only server on one documented API. The build in OFFER below is quoted on the call.
export const STARTING_PRICE = MCP_SERVER_PRICE_FROM;

// The offer. Days are working days counted from the kickoff (day 0).
// The 10 days are promised for the MCP server. An MCP App's own screens get their date on the call.
export const OFFER = {
  perMonth: 2,
  nextOpening: "January",
  demoDay: 5,
  liveDay: 10,
  fixDays: 14, // calendar days after go-live
  needs: ["Your API docs", "A test account", "A 30-minute kickoff call"],
  price: "The smallest is a read-only server on one API. This build gets one fixed price on the call.",
  screens: "This date is for the MCP server. Your own screens get their date on the call.",
  included: [
    ["6 to 8 tools", "Built for the questions your users ask most."],
    ["Each user signs in as themselves", "They see only what your server lets them see."],
    ["Drafts wait for approval", "A change is drafted first. A person approves it."],
    ["An audit log", "Every change is logged."],
    ["It runs in your cloud", "The code and the IP are yours from day one."],
    ["Setup steps for your users", "Written so they can follow them without help."],
    ["Two weeks of fixes", "If something I built breaks, I fix it."],
  ],
  milestones: [
    {
      key: "kickoff",
      title: "Kickoff",
      body: "We pick the questions your users ask most and the actions they need. That becomes 6 to 8 tools.",
    },
    {
      key: "demo",
      title: "You try it",
      body: "You add it to your own Claude and use it on real questions, signed in as a real user.",
    },
    {
      key: "live",
      title: "It goes live",
      body: "Approvals and the audit log are in. It runs in your cloud, and your users get setup steps they can follow.",
    },
    {
      key: "fixes",
      title: "I stay on",
      body: "Two weeks of fixes. The code and the IP have been yours since day one.",
    },
  ],
} as const;

export const PROOF = {
  jj: {
    headline: ["11 department heads work through my MCP server.", "It's live in Claude today."],
    name: "JJ Brain",
    client: "Johnny & Jugnu, a restaurant chain",
    body: "Department heads tell Claude what needs doing. It becomes a tracked plan with an owner and a deadline.",
    build:
      "I built it alone: nine tools, Microsoft sign-in, access by role, and an approval step before any change. It's covered by 2,624 automated tests.",
    screens: "JJ Brain answers in text. The app at the top of this page shows the kind of screens I build.",
  },
  // Bars are drawn to scale from these numbers.
  time: [
    { before: "2+ hours", beforeMinutes: 120, after: "15 minutes", afterMinutes: 15, what: "Finding the cause of an error in Salesforce logs, for Speridian." },
    { before: "3 to 4 weeks", beforeMinutes: 3 * 5 * 8 * 60, after: "3 hours", afterMinutes: 180, what: "Loading fee sheets from Excel into Salesforce, for Speridian." },
  ],
  match: {
    value: "99.7%",
    what: "of about 14,500 members matched between HubSpot and Salesforce, for a US AI consultancy. The CEO then asked me to join the core team.",
  },
};

export const FAQ = [
  { q: "What is an MCP App?", a: "Your product inside Claude and ChatGPT. The assistant can use your data and actions, and your own screens, such as a table, a chart or a form, show up right in the conversation." },
  { q: "What is the MCP server part?", a: "The engine under the app. It speaks MCP, the open Model Context Protocol, and connects the assistant to your API with each user's own permissions. In Claude it shows up as a connector." },
  { q: "Does it work in ChatGPT too?", a: "Yes. OpenAI built its Apps SDK for ChatGPT on MCP, so the same MCP App works there. The review steps differ, so we plan the ChatGPT part on the call." },
  { q: "How do you keep our customers' data safe?", a: "Each user signs in as themselves, and your server decides what they can see. Writes are drafted first and need approval. Every change is logged. The server runs in your cloud." },
  { q: "Why not build it ourselves?", a: "You can. If your team has the time, do it. If not, I build it while they stay on your roadmap, and you can try the MCP server on day 5." },
  { q: "What does it cost?", a: `MCP servers start at $${STARTING_PRICE}, for a read-only server on one documented API. You get one fixed price on the call, before we start. It depends on how many tools you need, whether they only read or also change data, and how many screens you want in the chat.` },
  { q: "Who owns the code?", a: "You do. The code, the IP and the deployment are yours from day one." },
];
