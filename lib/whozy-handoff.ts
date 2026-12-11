// The small parts of Whozy the browser needs. No zod here, so the widget stays light.

export const WHOZY_LIMITS = { chars: 600 } as const;

/** The message the visitor sends Huzair on WhatsApp after a sketch. */
export function handoffText(product: string, tools: { name: string }[] | null) {
  const list = tools?.length ? ` Tools we sketched: ${tools.map((t) => t.name).join(", ")}.` : "";
  return `Hi Huzair, I tried Whozy on your site. Our product: ${product}.${list} I'd like to talk about a Claude connector.`;
}
