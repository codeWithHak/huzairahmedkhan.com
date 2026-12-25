// The one place where the hero meets the live app and its sample data.
import { DEMO, type Kind } from "@/lib/home/demo-data";
import type { AppEvent } from "@/components/home/live-app/LiveApp";

export { LiveApp, type AppEvent } from "@/components/home/live-app/LiveApp";

/** The call that fills the app's first screen. */
export const MAIN_TOOL = "list_attention";

const DRAFT: Record<Kind, string> = {
  crm: "a follow-up",
  helpdesk: "a reply",
  store: "a reorder",
  projects: "a new due date",
};

/** A few words for the visitor's brief, or null when the message is only plumbing. */
export function triedPhrase(e: AppEvent, kind: Kind): string | null {
  if (!e.ok || e.dir !== "from-server") return null;
  if (e.tool === "get_record") return `opened a ${DEMO[kind].noun.one}`;
  if (e.tool === "draft_action") return `drafted ${DRAFT[kind]}`;
  if (e.tool === "approve_action") return `approved ${DRAFT[kind]}`;
  return null;
}
