// What the Reach and Journey sections say about one question, per product kind.
// Questions, answers and records come from the shared sample data, so every number matches the live app.
// Maya is a made-up user. Only her role and what she may see are defined here.
import { DEMO, DEFAULT_PRODUCT, inSentence, type Kind } from "@/lib/home/demo-data";

export const TOOL = "list_attention";
export const USER = "Maya";
// The four tools of the live MCP App on this page.
export const TOOLS = [TOOL, "get_record", "draft_action", "approve_action"];

const WHO: Record<Kind, { role: string; scope: string; others: string; path: string }> = {
  crm: { role: "sales rep", scope: "her accounts", others: "Other reps' deals", path: "/deals" },
  helpdesk: { role: "support agent", scope: "her queue", others: "Other agents' tickets", path: "/tickets" },
  store: { role: "store manager", scope: "her store", others: "Other stores' products", path: "/products" },
  projects: { role: "project lead", scope: "her projects", others: "Other teams' tasks", path: "/tasks" },
};

const NUMBER = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

export type Story = ReturnType<typeof storyFor>;

export function storyFor(kind: Kind, product: string) {
  const d = DEMO[kind];
  const who = WHO[kind];
  const count = d.records.length;
  const shown = d.records.slice(0, 3).map((r) => ({ id: r.id, title: r.title, main: r.main }));
  const named = product !== DEFAULT_PRODUCT;
  const p = inSentence(product);
  return {
    kind,
    product,
    /** The name inside a sentence: "your product" until they type one. */
    p,
    named,
    question: d.question,
    answer: d.answer(product),
    heading: d.heading,
    noun: d.noun,
    count,
    countWord: NUMBER[count] ?? String(count),
    shown,
    more: count - shown.length,
    action: d.action.label,
    approve: d.action.approve,
    draftOf: d.action.title.toLowerCase(),
    ...who,
    get: `GET ${who.path}`,
    steps: [
      {
        title: "Your user asks",
        body: `${USER} is a ${who.role}. She asks Claude or ChatGPT about ${p}, in her own words.`,
      },
      {
        title: "The assistant calls your MCP server",
        body: "The assistant picks one of your tools and sends the question as a short, exact request.",
      },
      {
        title: "Your server checks who's asking",
        body: `${USER} signed in as herself, so the request can only reach ${who.scope}.`,
      },
      {
        title: "Your API answers",
        body: `It's the API you already have, unchanged. Her ${NUMBER[count]?.toLowerCase() ?? count} ${d.noun.many} come back. Everyone else's stay where they are.`,
      },
      {
        title: "Your screen opens in the chat",
        body: `A click goes back the same way, and nothing is sent until ${USER} approves the draft.`,
      },
    ],
  };
}
