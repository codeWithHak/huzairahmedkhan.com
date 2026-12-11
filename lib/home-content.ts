// All homepage copy lives here, so the SEO work (FAQPage schema, llms.txt)
// can read the same text the page shows.
//
// Every fact below comes from Huzair's own project notes
// (docs/project-details.md in codeWithHak/portfolio). Do not add a number,
// client name or claim without a source. Names cleared for public use:
// Johnny & Jugnu, Speridian, Quinn. Client order, invoice and department
// counts stay out until Huzair approves them.

export const SITE = {
  name: "Huzair Ahmed Khan",
  role: "AI engineer",
  city: "Lahore, Pakistan",
  whatsapp: "923313391666",
  upwork: "https://www.upwork.com/freelancers/~01655224ec78cdc162",
  linkedin: "https://www.linkedin.com/in/huzair-ahmed-khan/",
  github: "https://github.com/codeWithHak",
  // Set NEXT_PUBLIC_BOOKING_URL (Cal.com or Calendly) to send "Book a call"
  // there. Until then it opens WhatsApp with a short message filled in.
  booking: process.env.NEXT_PUBLIC_BOOKING_URL ?? "",
} as const;

export function whatsappHref(text: string) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}

export const BOOKING_HREF =
  SITE.booking ||
  whatsappHref(
    "Hi Huzair, I found your site. I'd like to talk about a Claude connector for our product.",
  );

export const BOOKING_IS_CALENDAR = Boolean(SITE.booking);

export const HERO = {
  eyebrow: "Claude connectors for software companies and AI agencies",
  title: "Let your customers use your product from inside Claude.",
  lede: "I build production MCP connectors that let people ask Claude about their data in your app, and act on it safely. A working demo on day 5. Live in 10 days.",
} as const;

export const CLIENTS = ["Johnny & Jugnu", "Speridian", "Quinn", "A US AI consultancy"] as const;

export const OFFER = {
  name: "Claude Connector in 10 Days",
  summary:
    "One fixed-scope build. You get a connector your customers can add to their own Claude account, built to the standard a security review expects.",
  includes: [
    "A production MCP server with 6 to 8 tools shaped around what your users actually ask",
    "Each user signs in with their own account (OAuth or Microsoft Entra), and your server decides what they can see",
    "Draft and approve before anything is written back to your product",
    "An audit log of every change, with who made it",
    "Hosted in your cloud. The code and the IP are yours",
    "A launch kit for your users, and 14 days of fixes after go-live",
  ],
  needs: ["Your API docs", "A test account", "A 30-minute kickoff call"],
  payment: "Half after the day-5 demo, half at go-live.",
} as const;

export type CaseStudy = {
  slug: string;
  client: string;
  title: string;
  /** One answer-first sentence, used as the page description and lede. */
  summary: string;
  problem: string;
  built: string[];
  result: string;
  stack: string[];
};

export const CASES: CaseStudy[] = [
  {
    slug: "jj-brain",
    client: "Johnny & Jugnu, a restaurant chain in Pakistan",
    title: "A remote Claude connector used across every department",
    summary:
      "I built JJ Brain, a remote Claude connector for Johnny & Jugnu. Department heads tell Claude what needs doing, and it becomes a tracked plan with an owner and a deadline, behind per-user Microsoft sign-in, role-based access and an audit trail.",
    problem:
      "Department heads turned meetings into plans by hand, then chased each owner for updates.",
    built: [
      "A custom remote MCP connector that heads add to their own Claude account, at one address for everyone",
      "Each person signs in with their own Microsoft account. Heads see their whole department, staff change only the work they own",
      "Every save records who made the change, for a full audit trail",
      "Plans land in SharePoint, and Power Automate follows up with Teams reminders and a weekly digest",
    ],
    result:
      "A head says what needs doing in plain words, and it becomes a tracked plan with an owner and a deadline. Covered by 2,624 automated tests.",
    stack: ["Remote MCP", "Python", "Microsoft Entra ID", "SharePoint", "Power Automate", "Claude"],
  },
  {
    slug: "membership-crm-diagnostic",
    client: "A US AI consultancy, for a US membership organisation",
    title: "Found why members were leaving, across two CRMs",
    summary:
      "For a US AI consultancy, I joined the HubSpot and Salesforce data of a US membership organisation and found that more than half of lost members left because their employer stopped paying.",
    problem:
      "The organisation knew it was losing members but not why. The answer was split across HubSpot and Salesforce.",
    built: [
      "Joined the HubSpot and Salesforce exports person by person, about 14,500 active members with 99.7% matched",
      "Kept raw CRM data on the local machine. The report used totals only, with no names or personal details",
      "Delivered a 5-page diagnostic, a 2-page brief, a renewal call list and scripts anyone can re-run",
    ],
    result:
      "More than half of lost members left because their employer stopped paying, not by choice. The first fix is a weekly coverage check before renewals. After the walkthrough, the CEO asked me to join the core team.",
    stack: ["Python", "HubSpot", "Salesforce", "Data analysis"],
  },
  {
    slug: "foodpanda-payout-check",
    client: "Johnny & Jugnu, audit team",
    title: "A 10-day payout check now runs in 45 minutes",
    summary:
      "I built a reconciliation engine for Johnny & Jugnu's audit team that checks every Foodpanda payout against the orders. A check that took 10 days now runs in 45 minutes.",
    problem:
      "The audit team checked every Foodpanda payout against the orders by hand, from spreadsheets that did not agree.",
    built: [
      "A reconciliation engine that matches each invoice to its orders to the exact rupee",
      "Flags every wrong charge, with a claim sheet ready to send to Foodpanda",
      "Builds the monthly P&L as an Excel workbook and one HTML page, with acceptance checks for each month",
    ],
    result: "A check that took 10 days now takes 45 minutes. Covered by 215 automated tests.",
    stack: ["Python", "Data reconciliation", "Excel automation"],
  },
];

export const MORE_WORK = [
  {
    who: "Speridian",
    what: "An agent that reads Salesforce logs and finds the cause of an error",
    result: "2+ hours down to 15 minutes",
  },
  {
    who: "Speridian",
    what: "Loading fee sheets from Excel into Salesforce",
    result: "3 to 4 weeks down to about 3 hours",
  },
  {
    who: "Quinn",
    what: "Support and operations AI for e-commerce, built with Hashir Hussain",
    result: "60 to 80% lower running cost, first reply in under 15 seconds",
  },
] as const;

export const STEPS = [
  {
    when: "Day 0",
    title: "Kickoff",
    body: "A 30-minute call. We pick the questions your users ask most and the actions they need. You share API docs and a test account.",
  },
  {
    when: "Days 1 to 4",
    title: "Build",
    body: "I build the MCP server, sign-in and permissions against your test account.",
  },
  {
    when: "Day 5",
    title: "Working demo",
    body: "You add the connector to Claude and try it on real questions. If it works for you, the first half is paid.",
  },
  {
    when: "Days 6 to 10",
    title: "Harden and launch",
    body: "Approvals before writes, the audit log, deployment to your cloud, and a launch kit for your users.",
  },
  {
    when: "After launch",
    title: "14 days of fixes",
    body: "Anything that breaks or reads wrong in real use, I fix.",
  },
] as const;

export const ABOUT = {
  paragraphs: [
    "I'm Huzair, an AI engineer in Lahore. I work as a forward-deployed engineer: I sit with the team, find the work they still do by hand, and ship the AI that takes it off them.",
    "Most of what I build now is Claude connectors and agents that touch real business systems, such as Salesforce, HubSpot, SharePoint and Teams. I care about the parts that make it safe to switch on: sign-in, permissions, approvals and tests.",
    "I also teach. I led an AI summer camp at Governor House Sindh for more than 500 students, and Apna Tutor, an AI tutor I built, won the Apna Mustaqbil hackathon.",
  ],
} as const;

export const FAQ = [
  {
    q: "What is a Claude connector?",
    a: "A connector is a small server that speaks MCP, the open Model Context Protocol. Once a user adds it to their Claude account, Claude can read from and act in your product on their behalf, with the same permissions that user already has.",
  },
  {
    q: "Does it work with ChatGPT too?",
    a: "The connector is built on MCP, which is an open standard, so the same server can be reused by other AI apps that support MCP. Tell me on the call which ones matter to your customers.",
  },
  {
    q: "How long does it take?",
    a: "Ten working days from kickoff. You see a working demo on day 5 and decide then whether to continue.",
  },
  {
    q: "What do you need from us?",
    a: "Your API docs, a test account, and a 30-minute kickoff call. A developer who can answer questions about the API helps, but is not required every day.",
  },
  {
    q: "How do you keep our customers' data safe?",
    a: "Each user signs in with their own account, and your server decides what they can see. Anything that writes back to your product is drafted first and needs approval. Every change is logged with who made it. The server runs in your cloud, not mine.",
  },
  {
    q: "Who owns the code?",
    a: "You do. The code, the IP and the deployment are yours from day one.",
  },
  {
    q: "Do you work with agencies?",
    a: "Yes. I can build the connector under your agency's name for your client, and stay in the background.",
  },
  {
    q: "How do we pay?",
    a: "A fixed price agreed before we start. Half after the day-5 demo, half at go-live.",
  },
] as const;
