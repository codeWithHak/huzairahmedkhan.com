// Sample data behind the live MCP App. All names are invented.
// Shared by the MCP server (app/mcp) and the page, so both always tell the same story.

export type Kind = "crm" | "helpdesk" | "store" | "projects";

export const KINDS: { id: Kind; label: string }[] = [
  { id: "crm", label: "CRM" },
  { id: "helpdesk", label: "Helpdesk" },
  { id: "store", label: "Online store" },
  { id: "projects", label: "Project tool" },
];

export const DEFAULT_PRODUCT = "Your product";

/** The product name as it reads inside a sentence. */
export const inSentence = (product: string) =>
  product === DEFAULT_PRODUCT ? "your product" : product;

export type Field = { label: string; value: string };

export type DemoDraft = {
  id: string;
  /** Short lines above the text: who it goes to, what changes. */
  lines: Field[];
  /** What the visitor can edit. */
  body: string;
};

export type DemoRecord = {
  id: string;
  /** Row, left: main line and the quieter line under it. */
  title: string;
  sub: string;
  /** Row, right: main figure and the quieter figure under it. */
  main: string;
  side: string;
  /** The same two figures as numbers, for sorting. */
  mainNum: number;
  sideNum: number;
  /** What this record adds to the total in the list header. */
  amount: number;
  /** True when the quick filter keeps it. */
  hot: boolean;
  /** The person or place in a few words, under the title in the detail view. */
  who: string;
  fields: Field[];
  history: { when: string; what: string }[];
  draft: DemoDraft;
  /** Finishes "Drafted …" and "I approved …", e.g. "the follow-up to Marrowby Freight". */
  did: string;
};

export type DemoSort = { id: string; label: string; by: "mainNum" | "sideNum"; dir: 1 | -1 };

export type DemoKind = {
  id: Kind;
  label: string;
  /** What the user types in the chat. */
  question: string;
  /** The assistant's short reply. Every number in it can be checked in the list. */
  answer: (product: string) => string;
  /** Heading of the list, e.g. "Quiet deals". */
  heading: string;
  /** What the first call returned, e.g. "Found 5 quiet deals". */
  found: string;
  noun: { one: string; many: string };
  columns: { title: string; main: string; side: string };
  /** How the header total reads: prefix + number + suffix. `one` is the suffix after a 1. */
  total: { prefix: string; suffix: string; one: string };
  /** Label of the quick filter that keeps the `hot` records. */
  hotLabel: string;
  sorts: [DemoSort, DemoSort];
  /** The one action. */
  action: { label: string; busy: string; title: string; bodyLabel: string; approve: string; receipt: string };
  /** Shown under "Done" before anything is approved. */
  emptyDone: string;
  /** Already in the default order (first sort). */
  records: DemoRecord[];
};

export const AUDIT_LINE = "Approved by you, just now. Sample data, nothing was saved.";
export const AUDIT_LINE_EDITED =
  "Edited and approved by you, just now. Sample data, nothing was saved.";

const CRM: DemoKind = {
  id: "crm",
  label: "CRM",
  question: "Which deals over $10k have gone quiet?",
  answer: (p) =>
    `Five deals in ${inSentence(p)} have had no reply for a week or more. They add up to $133,500. Marrowby Freight is the biggest and has been quiet the longest.`,
  heading: "Quiet deals",
  found: "Found 5 quiet deals",
  noun: { one: "deal", many: "deals" },
  columns: { title: "Company", main: "Value", side: "Quiet for" },
  total: { prefix: "$", suffix: " in total", one: " in total" },
  hotLabel: "Over $20k",
  sorts: [
    { id: "wait", label: "Quiet longest", by: "sideNum", dir: -1 },
    { id: "value", label: "Biggest first", by: "mainNum", dir: -1 },
  ],
  action: {
    label: "Draft a follow-up",
    busy: "Writing the follow-up",
    title: "Follow-up draft",
    bodyLabel: "Message",
    approve: "Approve follow-up",
    receipt: "Follow-up approved",
  },
  emptyDone: "Approve a follow-up and the deal moves here.",
  records: [
    {
      id: "marrowby",
      title: "Marrowby Freight",
      sub: "Dana Ostrow",
      main: "$48,200",
      side: "12 days quiet",
      mainNum: 48200,
      sideNum: 12,
      amount: 48200,
      hot: true,
      who: "Dana Ostrow, VP Operations",
      fields: [
        { label: "Value", value: "$48,200 a year" },
        { label: "Stage", value: "Proposal" },
        { label: "Last reply", value: "12 days ago" },
        { label: "Size", value: "14 depots" },
      ],
      history: [
        { when: "12 days ago", what: "Dana asked for a price for all 14 depots" },
        { when: "11 days ago", what: "You sent the proposal" },
        { when: "4 days ago", what: "Dana opened it twice" },
      ],
      draft: {
        id: "draft-marrowby",
        lines: [
          { label: "To", value: "Dana Ostrow" },
          { label: "Subject", value: "Starting with three depots" },
        ],
        body: "Hi Dana,\n\nI priced all 14 depots at once, which is a lot to sign off. We could start with your three busiest and add the rest when it's working.\n\nIs 20 minutes this week enough to pick the three?",
      },
      did: "the follow-up to Marrowby Freight",
    },
    {
      id: "sandry",
      title: "Sandry & Voss",
      sub: "Owen Achterberg",
      main: "$18,400",
      side: "11 days quiet",
      mainNum: 18400,
      sideNum: 11,
      amount: 18400,
      hot: false,
      who: "Owen Achterberg, Partner",
      fields: [
        { label: "Value", value: "$18,400 a year" },
        { label: "Stage", value: "Contract" },
        { label: "Last reply", value: "11 days ago" },
        { label: "Size", value: "35 people" },
      ],
      history: [
        { when: "13 days ago", what: "You sent the contract" },
        { when: "11 days ago", what: "Owen asked for 30 days' notice, not 60" },
        { when: "Since then", what: "Nobody has answered Owen" },
      ],
      draft: {
        id: "draft-sandry",
        lines: [
          { label: "To", value: "Owen Achterberg" },
          { label: "Subject", value: "30 days' notice is fine" },
        ],
        body: "Hi Owen,\n\nYou asked for 30 days' notice and I should have answered sooner. Yes, that works. It's the only line I changed in the contract.\n\nIf you're happy with it, it's ready to sign.",
      },
      did: "the follow-up to Sandry & Voss",
    },
    {
      id: "pellworth",
      title: "Pellworth Clinics",
      sub: "Luis Arden",
      main: "$31,500",
      side: "9 days quiet",
      mainNum: 31500,
      sideNum: 9,
      amount: 31500,
      hot: true,
      who: "Luis Arden, IT Director",
      fields: [
        { label: "Value", value: "$31,500 a year" },
        { label: "Stage", value: "Security review" },
        { label: "Last reply", value: "9 days ago" },
        { label: "Size", value: "6 clinics" },
      ],
      history: [
        { when: "10 days ago", what: "You answered the security questions" },
        { when: "9 days ago", what: "Luis passed them to the security team" },
        { when: "2 days ago", what: "They opened the page on data storage" },
      ],
      draft: {
        id: "draft-pellworth",
        lines: [
          { label: "To", value: "Luis Arden" },
          { label: "Subject", value: "Questions on data storage?" },
        ],
        body: "Hi Luis,\n\nYour security team has had our answers for nine days. If data storage is the part they're unsure about, our engineer can go through it with them in 15 minutes.\n\nWho should I invite?",
      },
      did: "the follow-up to Pellworth Clinics",
    },
    {
      id: "tamsin",
      title: "Tamsin Row Hotels",
      sub: "Greta Lindholm",
      main: "$22,800",
      side: "8 days quiet",
      mainNum: 22800,
      sideNum: 8,
      amount: 22800,
      hot: true,
      who: "Greta Lindholm, General Manager",
      fields: [
        { label: "Value", value: "$22,800 a year" },
        { label: "Stage", value: "Trial" },
        { label: "Last reply", value: "8 days ago" },
        { label: "Size", value: "20 staff" },
      ],
      history: [
        { when: "15 days ago", what: "The trial started" },
        { when: "8 days ago", what: "Greta said the front desk likes it" },
        { when: "Today", what: "6 of 20 staff have signed in" },
      ],
      draft: {
        id: "draft-tamsin",
        lines: [
          { label: "To", value: "Greta Lindholm" },
          { label: "Subject", value: "The other 14 people" },
        ],
        body: "Hi Greta,\n\nGood to hear the front desk likes it. Six of your 20 staff have signed in so far, and housekeeping hasn't started.\n\nCan I set them up for you this week? It takes me an hour and them five minutes.",
      },
      did: "the follow-up to Tamsin Row Hotels",
    },
    {
      id: "kestrel",
      title: "Kestrel Yard Builders",
      sub: "Nora Trent",
      main: "$12,600",
      side: "7 days quiet",
      mainNum: 12600,
      sideNum: 7,
      amount: 12600,
      hot: false,
      who: "Nora Trent, Office Manager",
      fields: [
        { label: "Value", value: "$12,600 a year" },
        { label: "Stage", value: "Demo done" },
        { label: "Last reply", value: "7 days ago" },
        { label: "Size", value: "48 people" },
      ],
      history: [
        { when: "8 days ago", what: "You gave Nora a demo" },
        { when: "7 days ago", what: "Nora sent a payroll file to test" },
        { when: "Yesterday", what: "The test import passed" },
      ],
      draft: {
        id: "draft-kestrel",
        lines: [
          { label: "To", value: "Nora Trent" },
          { label: "Subject", value: "Your payroll file works" },
        ],
        body: "Hi Nora,\n\nI tested the payroll file you sent. All 48 people came through with the right hours, and you don't need to change anything on your side.\n\nWould you like to see it with last month's numbers?",
      },
      did: "the follow-up to Kestrel Yard Builders",
    },
  ],
};

const HELPDESK: DemoKind = {
  id: "helpdesk",
  label: "Helpdesk",
  question: "Which tickets are about to miss our 4-hour reply time?",
  answer: (p) =>
    `Five tickets in ${inSentence(p)} will pass the 4-hour limit in the next two hours. Three have less than an hour left. The most urgent is from Mina Farrow at Corriedale Books, with 18 minutes left.`,
  heading: "Due for a reply",
  found: "Found 5 tickets due for a reply",
  noun: { one: "ticket", many: "tickets" },
  columns: { title: "Ticket", main: "Time left", side: "People affected" },
  total: { prefix: "", suffix: " people affected", one: " person affected" },
  hotLabel: "Under 1 hour",
  sorts: [
    { id: "time", label: "Least time", by: "mainNum", dir: 1 },
    { id: "people", label: "Most people", by: "sideNum", dir: -1 },
  ],
  action: {
    label: "Draft a reply",
    busy: "Writing the reply",
    title: "Reply draft",
    bodyLabel: "Reply",
    approve: "Approve reply",
    receipt: "Reply approved",
  },
  emptyDone: "Approve a reply and the ticket moves here.",
  records: [
    {
      id: "blank-export",
      title: "Invoice export is blank",
      sub: "Mina Farrow",
      main: "18 min left",
      side: "14 people",
      mainNum: 18,
      sideNum: 14,
      amount: 14,
      hot: true,
      who: "Mina Farrow, Corriedale Books",
      fields: [
        { label: "Time left", value: "18 minutes" },
        { label: "Waiting", value: "3 h 42 min" },
        { label: "Affects", value: "14 people" },
        { label: "Plan", value: "Business" },
      ],
      history: [
        { when: "3h 42m ago", what: "“The file downloads but it's empty”" },
        { when: "2 hours ago", what: "Mina tried again and sent the file" },
        { when: "Just now", what: "Exports fail on dates before the account opened" },
      ],
      draft: {
        id: "draft-blank-export",
        lines: [
          { label: "To", value: "Mina Farrow" },
          { label: "Re", value: "Invoice export is blank" },
        ],
        body: "Hi Mina,\n\nSorry about the empty file. The export breaks when the start date is earlier than the day you opened your account. Pick a later date and it fills in.\n\nThe bug is ours. I'll write when it's fixed.",
      },
      did: "the reply to Mina Farrow",
    },
    {
      id: "locked-out",
      title: "Locked out after reset",
      sub: "Juno Tabor",
      main: "35 min left",
      side: "6 people",
      mainNum: 35,
      sideNum: 6,
      amount: 6,
      hot: true,
      who: "Juno Tabor, Wexcombe Tutors",
      fields: [
        { label: "Time left", value: "35 minutes" },
        { label: "Waiting", value: "3 h 25 min" },
        { label: "Affects", value: "6 people" },
        { label: "Plan", value: "Team" },
      ],
      history: [
        { when: "Yesterday", what: "Juno reset the team password" },
        { when: "3h 25m ago", what: "“None of us can get in”" },
        { when: "Just now", what: "An old tablet keeps trying the old password" },
      ],
      draft: {
        id: "draft-locked-out",
        lines: [
          { label: "To", value: "Juno Tabor" },
          { label: "Re", value: "Locked out after reset" },
        ],
        body: "Hi Juno,\n\nYour reset worked. A tablet still has the old password, and its failed tries lock the account for all six of you.\n\nSign out on the tablet, wait five minutes, then try the new password.",
      },
      did: "the reply to Juno Tabor",
    },
    {
      id: "double-orders",
      title: "Orders arrive twice",
      sub: "Ari Solberg",
      main: "50 min left",
      side: "42 people",
      mainNum: 50,
      sideNum: 42,
      amount: 42,
      hot: true,
      who: "Ari Solberg, Brindle & Fenn",
      fields: [
        { label: "Time left", value: "50 minutes" },
        { label: "Waiting", value: "3 h 10 min" },
        { label: "Affects", value: "42 people" },
        { label: "Plan", value: "Business" },
      ],
      history: [
        { when: "2 days ago", what: "A second webhook was added" },
        { when: "3h 10m ago", what: "“Every order shows up two times”" },
        { when: "Just now", what: "Both webhooks send to the same address" },
      ],
      draft: {
        id: "draft-double-orders",
        lines: [
          { label: "To", value: "Ari Solberg" },
          { label: "Re", value: "Orders arrive twice" },
        ],
        body: "Hi Ari,\n\nYou have two webhooks sending to the same address, so every order arrives twice. The second was added two days ago.\n\nShall I turn that one off? No orders will be lost.",
      },
      did: "the reply to Ari Solberg",
    },
    {
      id: "wrong-tax",
      title: "Wrong tax on invoice",
      sub: "Noor Haddad",
      main: "1h 20m left",
      side: "1 person",
      mainNum: 80,
      sideNum: 1,
      amount: 1,
      hot: false,
      who: "Noor Haddad, Lanternfield Studio",
      fields: [
        { label: "Time left", value: "1 h 20 min" },
        { label: "Waiting", value: "2 h 40 min" },
        { label: "Affects", value: "1 person" },
        { label: "Plan", value: "Solo" },
      ],
      history: [
        { when: "Last week", what: "Noor changed the billing address" },
        { when: "2h 40m ago", what: "“You charged me the old tax rate”" },
        { when: "Just now", what: "Noor is right, by $38.40" },
      ],
      draft: {
        id: "draft-wrong-tax",
        lines: [
          { label: "To", value: "Noor Haddad" },
          { label: "Re", value: "Wrong tax on invoice" },
        ],
        body: "Hi Noor,\n\nYou're right. The invoice used your old address, so you paid $38.40 too much tax.\n\nWould you like that back on your card, or taken off next month's bill? Either way I'll send a corrected invoice.",
      },
      did: "the reply to Noor Haddad",
    },
    {
      id: "import-stops",
      title: "Import stops at row 500",
      sub: "Tomas Reyland",
      main: "1h 45m left",
      side: "9 people",
      mainNum: 105,
      sideNum: 9,
      amount: 9,
      hot: false,
      who: "Tomas Reyland, Otterbourne Supply",
      fields: [
        { label: "Time left", value: "1 h 45 min" },
        { label: "Waiting", value: "2 h 15 min" },
        { label: "Affects", value: "9 people" },
        { label: "Plan", value: "Team" },
      ],
      history: [
        { when: "2h 15m ago", what: "“It stops at 500 and shows no error”" },
        { when: "2 hours ago", what: "Tomas sent the file, 1,240 rows" },
        { when: "Just now", what: "Row 501 has a line break in the address" },
      ],
      draft: {
        id: "draft-import-stops",
        lines: [
          { label: "To", value: "Tomas Reyland" },
          { label: "Re", value: "Import stops at row 500" },
        ],
        body: "Hi Tomas,\n\nRow 501 has a line break inside the address, and the import stops there. Remove it and all 1,240 rows will load.\n\nIf you'd rather not touch the file, tell me and I'll send you a fixed copy.",
      },
      did: "the reply to Tomas Reyland",
    },
  ],
};

const STORE: DemoKind = {
  id: "store",
  label: "Online store",
  question: "What will sell out in the next 7 days?",
  answer: (p) =>
    `At today's pace, five products in ${inSentence(p)} will sell out in the next 7 days. The charcoal linen apron goes first, in 3 days. Restocking all five for a month costs $6,390.`,
  heading: "Selling out",
  found: "Found 5 products selling out",
  noun: { one: "product", many: "products" },
  columns: { title: "Product", main: "Sells out in", side: "In stock" },
  total: { prefix: "$", suffix: " to restock", one: " to restock" },
  hotLabel: "Under 5 days",
  sorts: [
    { id: "days", label: "Soonest", by: "mainNum", dir: 1 },
    { id: "stock", label: "Low stock", by: "sideNum", dir: 1 },
  ],
  action: {
    label: "Draft a reorder",
    busy: "Writing the reorder",
    title: "Reorder draft",
    bodyLabel: "Order note",
    approve: "Approve reorder",
    receipt: "Reorder approved",
  },
  emptyDone: "Approve a reorder and the product moves here.",
  records: [
    {
      id: "apron",
      title: "Charcoal linen apron",
      sub: "Aldermoor Textiles",
      main: "3 days left",
      side: "15 in stock",
      mainNum: 3,
      sideNum: 15,
      amount: 1650,
      hot: true,
      who: "Made by Aldermoor Textiles",
      fields: [
        { label: "In stock", value: "15" },
        { label: "Sells", value: "5 a day" },
        { label: "Sells out in", value: "3 days" },
        { label: "Unit cost", value: "$11.00" },
      ],
      history: [
        { when: "5 weeks ago", what: "Last order arrived, 150 aprons" },
        { when: "Last week", what: "35 sold" },
        { when: "For 30 days", what: "Order 150 for $1,650" },
      ],
      draft: {
        id: "draft-apron",
        lines: [
          { label: "To", value: "Aldermoor Textiles" },
          { label: "Order", value: "150 at $11.00, $1,650 total" },
        ],
        body: "Hello,\n\nWe'd like 150 more charcoal linen aprons, the same as last time.\n\nWe'll sell out in three days. If the full order takes longer than that, please send 50 now and the rest when they're ready.",
      },
      did: "the reorder of 150 linen aprons",
    },
    {
      id: "mug",
      title: "Moss stoneware mug",
      sub: "Fennimore Clay",
      main: "4 days left",
      side: "24 in stock",
      mainNum: 4,
      sideNum: 24,
      amount: 1350,
      hot: true,
      who: "Made by Fennimore Clay",
      fields: [
        { label: "In stock", value: "24" },
        { label: "Sells", value: "6 a day" },
        { label: "Sells out in", value: "4 days" },
        { label: "Unit cost", value: "$7.50" },
      ],
      history: [
        { when: "4 weeks ago", what: "Last order arrived, 160 mugs" },
        { when: "Last week", what: "42 sold" },
        { when: "For 30 days", what: "Order 180 for $1,350" },
      ],
      draft: {
        id: "draft-mug",
        lines: [
          { label: "To", value: "Fennimore Clay" },
          { label: "Order", value: "180 at $7.50, $1,350 total" },
        ],
        body: "Hi,\n\nPlease send 180 moss stoneware mugs to our usual address. That's 20 more than last time, because they're selling faster.\n\nWe have four days of stock left. Could you tell us today when they'll ship?",
      },
      did: "the reorder of 180 stoneware mugs",
    },
    {
      id: "kettle",
      title: "Pour-over kettle",
      sub: "Calderstone Metal",
      main: "5 days left",
      side: "10 in stock",
      mainNum: 5,
      sideNum: 10,
      amount: 1410,
      hot: false,
      who: "Made by Calderstone Metal",
      fields: [
        { label: "In stock", value: "10" },
        { label: "Sells", value: "2 a day" },
        { label: "Sells out in", value: "5 days" },
        { label: "Unit cost", value: "$23.50" },
      ],
      history: [
        { when: "6 weeks ago", what: "Last order arrived, 90 kettles" },
        { when: "Last week", what: "14 sold" },
        { when: "For 30 days", what: "Order 60 for $1,410" },
      ],
      draft: {
        id: "draft-kettle",
        lines: [
          { label: "To", value: "Calderstone Metal" },
          { label: "Order", value: "60 at $23.50, $1,410 total" },
        ],
        body: "Hello,\n\nPlease send us 60 pour-over kettles.\n\nWe'll sell out in five days and your normal delivery takes seven. Can you ship them express, and what would that add to the price?",
      },
      did: "the reorder of 60 kettles",
    },
    {
      id: "candle",
      title: "Large beeswax candle",
      sub: "Hollin Hives",
      main: "6 days left",
      side: "48 in stock",
      mainNum: 6,
      sideNum: 48,
      amount: 1020,
      hot: false,
      who: "Made by Hollin Hives",
      fields: [
        { label: "In stock", value: "48" },
        { label: "Sells", value: "8 a day" },
        { label: "Sells out in", value: "6 days" },
        { label: "Unit cost", value: "$4.25" },
      ],
      history: [
        { when: "3 weeks ago", what: "Last order arrived, 6 were cracked" },
        { when: "Last week", what: "56 sold" },
        { when: "For 30 days", what: "Order 240 for $1,020" },
      ],
      draft: {
        id: "draft-candle",
        lines: [
          { label: "To", value: "Hollin Hives" },
          { label: "Order", value: "240 at $4.25, $1,020 total" },
        ],
        body: "Hi,\n\nWe'd like 240 large beeswax candles, please. We need them within six days.\n\nSix candles in the last order arrived cracked. Could you put card between the layers this time?",
      },
      did: "the reorder of 240 beeswax candles",
    },
    {
      id: "board",
      title: "Oak serving board",
      sub: "Thornby Wood",
      main: "7 days left",
      side: "14 in stock",
      mainNum: 7,
      sideNum: 14,
      amount: 960,
      hot: false,
      who: "Made by Thornby Wood",
      fields: [
        { label: "In stock", value: "14" },
        { label: "Sells", value: "2 a day" },
        { label: "Sells out in", value: "7 days" },
        { label: "Unit cost", value: "$16.00" },
      ],
      history: [
        { when: "7 weeks ago", what: "Last order arrived, 110 boards" },
        { when: "Last week", what: "14 sold" },
        { when: "For 30 days", what: "Order 60 for $960" },
      ],
      draft: {
        id: "draft-board",
        lines: [
          { label: "To", value: "Thornby Wood" },
          { label: "Order", value: "60 at $16.00, $960 total" },
        ],
        body: "Hi,\n\nCan you make us 60 more oak serving boards? Same size and oil finish as last time.\n\nWe have one week of stock left, so delivery within six days would keep them on sale.",
      },
      did: "the reorder of 60 serving boards",
    },
  ],
};

const PROJECTS: DemoKind = {
  id: "projects",
  label: "Project tool",
  question: "Which tasks will miss their due date?",
  answer: (p) =>
    `Five tasks in ${inSentence(p)} will miss their due date. “Import old invoices” is the furthest behind, by 5 days. Together, the five hold up 10 other tasks.`,
  heading: "Running late",
  found: "Found 5 tasks running late",
  noun: { one: "task", many: "tasks" },
  columns: { title: "Task", main: "Late by", side: "Tasks held up" },
  total: { prefix: "", suffix: " tasks held up", one: " task held up" },
  hotLabel: "Over 2 days",
  sorts: [
    { id: "late", label: "Latest first", by: "mainNum", dir: -1 },
    { id: "blocks", label: "Holds up most", by: "sideNum", dir: -1 },
  ],
  action: {
    label: "Draft a new due date",
    busy: "Working out the new date",
    title: "New due date",
    bodyLabel: "Note to the team",
    approve: "Approve new date",
    receipt: "New date approved",
  },
  emptyDone: "Approve a new date and the task moves here.",
  records: [
    {
      id: "invoices",
      title: "Import old invoices",
      sub: "Rafe Linden",
      main: "5 days late",
      side: "holds up 2",
      mainNum: 5,
      sideNum: 2,
      amount: 2,
      hot: true,
      who: "Rafe Linden, Billing move",
      fields: [
        { label: "Due", value: "In 2 days" },
        { label: "Work left", value: "7 days" },
        { label: "Late by", value: "5 days" },
        { label: "Holds up", value: "2 tasks" },
      ],
      history: [
        { when: "4 days ago", what: "First 2,100 invoices imported" },
        { when: "Yesterday", what: "900 turned out to have no tax code" },
        { when: "Today", what: "Rafe is adding the codes by hand" },
      ],
      draft: {
        id: "draft-invoices",
        lines: [
          { label: "To", value: "Billing move team" },
          { label: "Due", value: "In 7 days (was in 2)" },
        ],
        body: "The invoice import now lands in 7 days. 900 old invoices have no tax code, and Rafe is adding them by hand.\n\nTwo tasks wait on this and move with it. If someone can take half the list, we can win back about three days.",
      },
      did: "the new date for “Import old invoices”",
    },
    {
      id: "load-test",
      title: "Load test the API",
      sub: "Jonah Petrie",
      main: "4 days late",
      side: "holds up 3",
      mainNum: 4,
      sideNum: 3,
      amount: 3,
      hot: true,
      who: "Jonah Petrie, Billing move",
      fields: [
        { label: "Due", value: "In 4 days" },
        { label: "Work left", value: "8 days" },
        { label: "Late by", value: "4 days" },
        { label: "Holds up", value: "3 tasks" },
      ],
      history: [
        { when: "3 days ago", what: "Test plan agreed" },
        { when: "Yesterday", what: "The test server was rebuilt, data lost" },
        { when: "Today", what: "Jonah is loading the data again" },
      ],
      draft: {
        id: "draft-load-test",
        lines: [
          { label: "To", value: "Billing move team" },
          { label: "Due", value: "In 8 days (was in 4)" },
        ],
        body: "The load test moves to 8 days from now. The test server was rebuilt yesterday and lost its data, so Jonah has to load it again first.\n\nThree tasks wait on the result. Please don't start them early, because the limits may change.",
      },
      did: "the new date for “Load test the API”",
    },
    {
      id: "copy-review",
      title: "Checkout copy review",
      sub: "Imani Cole",
      main: "3 days late",
      side: "holds up 4",
      mainNum: 3,
      sideNum: 4,
      amount: 4,
      hot: true,
      who: "Imani Cole, Spring launch",
      fields: [
        { label: "Due", value: "Tomorrow" },
        { label: "Work left", value: "4 days" },
        { label: "Late by", value: "3 days" },
        { label: "Holds up", value: "4 tasks" },
      ],
      history: [
        { when: "6 days ago", what: "First draft sent to legal" },
        { when: "This morning", what: "Legal came back with 11 changes" },
        { when: "Today", what: "Imani has started on them" },
      ],
      draft: {
        id: "draft-copy-review",
        lines: [
          { label: "To", value: "Spring launch team" },
          { label: "Due", value: "In 4 days (was tomorrow)" },
        ],
        body: "The checkout copy review moves to 4 days from now. Legal sent 11 changes this morning, and two of them affect the refund text.\n\nFour tasks wait on this. Design can start on the pages that legal didn't touch.",
      },
      did: "the new date for “Checkout copy review”",
    },
    {
      id: "access-fixes",
      title: "Accessibility fixes",
      sub: "Sena Aydin",
      main: "2 days late",
      side: "holds up 1",
      mainNum: 2,
      sideNum: 1,
      amount: 1,
      hot: false,
      who: "Sena Aydin, Spring launch",
      fields: [
        { label: "Due", value: "In 3 days" },
        { label: "Work left", value: "5 days" },
        { label: "Late by", value: "2 days" },
        { label: "Holds up", value: "1 task" },
      ],
      history: [
        { when: "5 days ago", what: "The audit found 23 problems" },
        { when: "Yesterday", what: "18 fixed, menus done" },
        { when: "Today", what: "The date picker needs a rebuild" },
      ],
      draft: {
        id: "draft-access-fixes",
        lines: [
          { label: "To", value: "Spring launch team" },
          { label: "Due", value: "In 5 days (was in 3)" },
        ],
        body: "Accessibility fixes need two more days. 18 of 23 are done. The date picker can't be used with a keyboard, so Sena is rebuilding it.\n\nOnly the final test waits on this, and it moves by the same two days.",
      },
      did: "the new date for “Accessibility fixes”",
    },
    {
      id: "handbook",
      title: "Partner handbook",
      sub: "Wren Ocampo",
      main: "1 day late",
      side: "holds up 0",
      mainNum: 1,
      sideNum: 0,
      amount: 0,
      hot: false,
      who: "Wren Ocampo, Partner program",
      fields: [
        { label: "Due", value: "In 5 days" },
        { label: "Work left", value: "6 days" },
        { label: "Late by", value: "1 day" },
        { label: "Holds up", value: "Nothing" },
      ],
      history: [
        { when: "Last week", what: "All chapters written" },
        { when: "2 days ago", what: "Wren asked sales for the support hours" },
        { when: "Today", what: "Still no answer from sales" },
      ],
      draft: {
        id: "draft-handbook",
        lines: [
          { label: "To", value: "Partner program team" },
          { label: "Due", value: "In 6 days (was in 5)" },
        ],
        body: "The partner handbook needs one more day. It's written, but Wren is still waiting for the support hours from sales.\n\nNothing else depends on it. Sales, could you send the hours today?",
      },
      did: "the new date for “Partner handbook”",
    },
  ],
};

export const DEMO: Record<Kind, DemoKind> = {
  crm: CRM,
  helpdesk: HELPDESK,
  store: STORE,
  projects: PROJECTS,
};

export const findRecord = (kind: Kind, id: string) =>
  DEMO[kind].records.find((r) => r.id === id);

/** The list's total in two parts, so the figure can stand out: ["$133,500", " in total"]. */
export const totalParts = (kind: Kind): [figure: string, rest: string] => {
  const { records, total } = DEMO[kind];
  const sum = records.reduce((n, r) => n + r.amount, 0);
  return [`${total.prefix}${sum.toLocaleString("en-US")}`, sum === 1 ? total.one : total.suffix];
};

const COUNT = ["No", "One", "Two", "Three", "Four", "Five"];

/** What is left after some records were approved: "Four deals are left, $85,300 in total." */
export const leftLine = (kind: Kind, approved: string[]) => {
  const { records, total, noun } = DEMO[kind];
  const left = records.filter((r) => !approved.includes(r.id));
  if (!left.length) return `That was the last ${noun.one}.`;
  const sum = left.reduce((n, r) => n + r.amount, 0);
  const one = left.length === 1;
  return `${COUNT[left.length]} ${one ? noun.one : noun.many} ${one ? "is" : "are"} left, ${total.prefix}${sum.toLocaleString("en-US")}${sum === 1 ? total.one : total.suffix}.`;
};

/** "$133,500 in total" */
export const totalLine = (kind: Kind) => totalParts(kind).join("");
