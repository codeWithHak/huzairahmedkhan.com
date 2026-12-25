// A real, public MCP server: stateless, no sign-in, invented sample data.
// The homepage talks to it, and so can any MCP client.
import { createHash } from "node:crypto";
import { createMcpHandler } from "mcp-handler";
import {
  RESOURCE_MIME_TYPE,
  registerAppResource,
  registerAppTool,
} from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";
import {
  AUDIT_LINE,
  AUDIT_LINE_EDITED,
  DEFAULT_PRODUCT,
  DEMO,
  findRecord,
  totalLine,
  type DemoRecord,
  type Kind,
} from "@/lib/home/demo-data";
import { VIEW_HTML } from "@/lib/home/mcp-view";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 10;

const MAX_BODY = 8 * 1024;
const MAX_NAME = 24;

// Hosts may cache the screen by its address, so the address changes with its content.
const VIEW_URI = `ui://live-demo/app-${createHash("sha256").update(VIEW_HTML).digest("hex").slice(0, 10)}.html`;

const INSTRUCTIONS = [
  "This is a public demo of an MCP App. Every company, person and number in it is invented sample data.",
  "Start with list_attention: it shows an interactive screen. Pick the kind that fits the question: crm, helpdesk, store or projects.",
  "get_record and draft_action take a kind and a record id from list_attention.",
  "Only the person can approve, with the button on the screen. Approving saves nothing and sends nothing.",
].join(" ");

const kind = z
  .enum(["crm", "helpdesk", "store", "projects"])
  .describe("Which sample product to show: crm, helpdesk, store (online shop) or projects.");
const id = z
  .string()
  .regex(/^[a-z][a-z-]{0,39}$/, "Use an id returned by list_attention.")
  .describe("A record id returned by list_attention, e.g. marrowby.");

const cleanProduct = (s?: string) =>
  [...(s ?? "").replace(/[^\p{L}\p{M}\p{N} .&'+-]/gu, "")].slice(0, MAX_NAME).join("").trim() ||
  DEFAULT_PRODUCT;

const READ = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

const text = (t: string) => [{ type: "text" as const, text: t }];
const missing = (k: Kind) => ({
  isError: true,
  content: text(
    `There is no such record in ${k}. Use one of: ${DEMO[k].records.map((r) => r.id).join(", ")}.`,
  ),
});

const row = (r: DemoRecord) => ({
  id: r.id,
  title: r.title,
  sub: r.sub,
  main: r.main,
  side: r.side,
  mainNum: r.mainNum,
  sideNum: r.sideNum,
  amount: r.amount,
  hot: r.hot,
});
const detail = (r: DemoRecord) => ({ id: r.id, who: r.who, fields: r.fields, history: r.history });

const mcp = createMcpHandler(
  (server) => {
    registerAppTool(
      server,
      "list_attention",
      {
        title: "Show what needs attention",
        description:
          "Use when someone asks what needs their attention: deals that went quiet (crm), tickets about to miss the reply time (helpdesk), products about to sell out (store) or tasks that will miss their due date (projects). Shows an interactive list of 5 sample records and returns them.",
        inputSchema: z.object({
          kind,
          product: z
            .string()
            .max(MAX_NAME)
            .optional()
            .describe("Product name to print at the top of the screen, up to 24 characters."),
        }),
        annotations: READ,
        _meta: { ui: { resourceUri: VIEW_URI, visibility: ["model", "app"] } },
      },
      async ({ kind: k, product }) => {
        const d = DEMO[k];
        const name = cleanProduct(product);
        const lines = d.records.map(
          (r) => `- ${r.title} (id: ${r.id}): ${r.main}, ${r.side}. ${r.who}.`,
        );
        return {
          content: text(
            `${d.found} in ${name}, ${totalLine(k)}. Invented sample data.\n${lines.join("\n")}`,
          ),
          structuredContent: {
            kind: k,
            product: name,
            heading: d.heading,
            noun: d.noun,
            columns: d.columns,
            total: d.total,
            hotLabel: d.hotLabel,
            sorts: d.sorts,
            action: d.action,
            emptyDone: d.emptyDone,
            records: d.records.map(row),
            // The first record comes complete, so a wide screen opens without a second call.
            first: detail(d.records[0]),
          },
        };
      },
    );

    registerAppTool(
      server,
      "get_record",
      {
        title: "Open one record",
        description:
          "Use after list_attention to read one record in full: its key facts and what happened recently.",
        inputSchema: z.object({ kind, id }),
        annotations: READ,
        _meta: { ui: { visibility: ["model", "app"] } },
      },
      async ({ kind: k, id: rid }) => {
        const r = findRecord(k, rid);
        if (!r) return missing(k);
        return {
          content: text(
            [
              `${r.title}. ${r.who}.`,
              ...r.fields.map((f) => `${f.label}: ${f.value}`),
              ...r.history.map((h) => `${h.when}: ${h.what}`),
            ].join("\n"),
          ),
          structuredContent: { kind: k, record: { ...row(r), ...detail(r) } },
        };
      },
    );

    registerAppTool(
      server,
      "draft_action",
      {
        title: "Draft the next step",
        description:
          "Use when someone wants to act on a record from list_attention. Writes a draft: a follow-up email (crm), a reply (helpdesk), a reorder (store) or a new due date (projects). It only returns text. Nothing is sent or saved.",
        inputSchema: z.object({ kind, id }),
        annotations: READ,
        _meta: { ui: { visibility: ["model", "app"] } },
      },
      async ({ kind: k, id: rid }) => {
        const r = findRecord(k, rid);
        if (!r) return missing(k);
        return {
          content: text(
            [
              `Draft of ${r.did}. Nothing is sent until the person approves it.`,
              ...r.draft.lines.map((l) => `${l.label}: ${l.value}`),
              "",
              r.draft.body,
            ].join("\n"),
          ),
          structuredContent: { kind: k, id: r.id, did: r.did, draft: r.draft },
        };
      },
    );

    registerAppTool(
      server,
      "approve_action",
      {
        title: "Approve a draft",
        description:
          "Called by the Approve button on the screen, after the person has read the draft. Returns a receipt. This is a demo: nothing is saved or sent.",
        inputSchema: z.object({
          kind,
          id,
          draftId: z
            .string()
            .regex(/^draft-[a-z-]{1,40}$/, "Use the draft id returned by draft_action.")
            .describe("The draft id returned by draft_action."),
          edited: z.boolean().optional().describe("True if the person changed the text."),
        }),
        // In a real product this is a write, so it says so and asks a person.
        annotations: {
          readOnlyHint: false,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: false,
        },
        _meta: { ui: { visibility: ["app"] } },
      },
      async ({ kind: k, id: rid, draftId, edited }) => {
        const r = findRecord(k, rid);
        if (!r) return missing(k);
        if (draftId !== r.draft.id)
          return {
            isError: true,
            content: text("That draft belongs to another record. Call draft_action again."),
          };
        const audit = edited ? AUDIT_LINE_EDITED : AUDIT_LINE;
        return {
          content: text(`${DEMO[k].action.receipt}: ${r.did}. ${audit}`),
          structuredContent: {
            kind: k,
            id: r.id,
            did: r.did,
            receipt: { title: DEMO[k].action.receipt, audit },
          },
        };
      },
    );

    registerAppResource(
      server,
      "Live demo screen",
      VIEW_URI,
      { description: "The interactive screen for list_attention." },
      async () => ({
        contents: [
          {
            uri: VIEW_URI,
            mimeType: RESOURCE_MIME_TYPE,
            text: VIEW_HTML,
            _meta: {
              ui: { csp: { connectDomains: [], resourceDomains: [] }, prefersBorder: true },
            },
          },
        ],
      }),
    );
  },
  {
    serverInfo: { name: "huzair-live-demo", version: "1.0.0" },
    instructions: INSTRUCTIONS,
    maxSubscriptions: 0,
  },
);

// Public sample data and no cookies, so browser-based MCP clients may call it from anywhere.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "content-type, accept, authorization, mcp-protocol-version, mcp-session-id, mcp-method, mcp-name, last-event-id, x-demo-session",
  "Access-Control-Expose-Headers": "mcp-session-id, mcp-protocol-version, www-authenticate",
  "Access-Control-Max-Age": "86400",
};

const rpcError = (
  status: number,
  code: number,
  message: string,
  rpcId: unknown = null,
  headers: Record<string, string> = {},
) =>
  Response.json(
    { jsonrpc: "2.0", id: rpcId, error: { code, message } },
    { status, headers: { ...CORS, "Cache-Control": "no-store", ...headers } },
  );

export async function POST(req: Request) {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY)
    return rpcError(413, -32600, "Request too large");
  const body = await req.text();
  if (Buffer.byteLength(body) > MAX_BODY) return rpcError(413, -32600, "Request too large");

  let message: { id?: unknown } | null;
  try {
    message = JSON.parse(body);
  } catch {
    return rpcError(400, -32700, "The body is not valid JSON");
  }
  // One small batch could ask for the whole screen hundreds of times, so batches are refused.
  if (Array.isArray(message))
    return rpcError(400, -32600, "Batches are not supported. Send one message per request.");

  // The homepage uses this to show what a real expired sign-in looks like.
  if (req.headers.get("x-demo-session") === "expired") {
    const rpcId = typeof message?.id === "number" || typeof message?.id === "string" ? message.id : null;
    return rpcError(401, -32001, "Your sign-in expired. Reconnect to continue.", rpcId, {
      "WWW-Authenticate":
        'Bearer error="invalid_token", error_description="The demo session expired"',
    });
  }

  const res = await mcp(new Request(req.url, { method: "POST", headers: req.headers, body }));
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(CORS)) headers.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

export const OPTIONS = () => new Response(null, { status: 204, headers: CORS });

const notAllowed = () =>
  rpcError(405, -32000, "This MCP server answers POST requests only.", null, {
    Allow: "POST, OPTIONS",
  });
export { notAllowed as GET, notAllowed as DELETE };
