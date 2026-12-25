// The visitor's brief, written as a prompt they can paste into their own assistant.
export function briefPrompt(o: { named: boolean; product: string; label: string; brief: string[] }): string {
  const who = o.named ? `I work on ${o.product}. Product type: ${o.label}.` : `I work on a software product. Type: ${o.label}.`;
  const it = o.named ? o.product : "our product";
  return [
    who,
    `We are thinking about an MCP App for it, so our users can use ${it} inside Claude and ChatGPT with our own screens, data and actions.`,
    "",
    "What I have so far:",
    ...o.brief.map((l) => `- ${l}`),
    "",
    "Help me think through a first version:",
    "1. Which 6 to 8 questions or tasks would our users bring to an assistant most often?",
    "2. For each one, what tool does it need? Give the name, the inputs and what it returns.",
    "3. Which tools only read data and which change it? Every change should be drafted first and approved by a person.",
    "4. What should the user see in the conversation for each: a table, a chart or a form?",
    "5. What do we need to decide about sign-in and permissions, so each user only sees their own data?",
    "",
    "Ask me questions about the product first. Then answer in plain words.",
  ].join("\n");
}
