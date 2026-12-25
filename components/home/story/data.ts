// What the Journey section says about one question, per product kind.
// Questions and records come from the shared sample data, so every number matches the live app.
// Maya is an example user. Only her role and what she may see are defined here.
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
    heading: d.heading,
    noun: d.noun,
    count,
    shown,
    more: count - shown.length,
    action: d.action.label,
    approve: d.action.approve,
    ...who,
    get: `GET ${who.path}?owner=${USER.toLowerCase()}`,
    steps: [
      {
        title: "Your user asks",
        body: "The assistant picks the right tool and sends it a request.",
      },
      {
        title: "Your server checks who's asking",
        body: `${USER} is signed in, so your API returns her ${d.noun.many} only. She can't see anyone else's.`,
      },
      {
        title: "Your screen opens in the chat",
        body: `${USER} can act from the chat. Nothing is sent until she approves the draft.`,
      },
    ],
  };
}
