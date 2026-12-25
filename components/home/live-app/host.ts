// Our own MCP Apps host: it owns the sandboxed frame, speaks the protocol with the app
// inside it, and makes the app's tool calls to our real MCP server at /mcp.
import { DEMO, findRecord, type Kind } from "@/lib/home/demo-data";
import type { AppEvent } from "./useLiveApp";

const PROTOCOL = "2026-01-26";
const TOOLS = ["list_attention", "get_record", "draft_action", "approve_action"];
const LINK_HOSTS = ["www.huzair.si", "huzair.si", "cal.com"];
const TIMEOUT = 12_000;
/** How long the screen may take to load and say hello. */
const HANDSHAKE = 8_000;
const MAX_NAME = 24;

type Json = Record<string, unknown>;
type Rpc = { jsonrpc: "2.0"; id?: number | string; method?: string; params?: Json; result?: unknown; error?: { code: number; message: string } };
type ToolResult = { isError?: boolean; structuredContent?: Json; content?: { type: string; text?: string }[] };

class RpcError extends Error {
  constructor(public code: number, message: string) {
    super(message);
  }
}
class Gone extends Error {}

export type HostOptions = {
  mount: HTMLElement;
  title: string;
  /** True while calls should carry the expired sign-in. */
  expired: () => boolean;
  onEvent: (e: AppEvent) => void;
  /** The server answered 401. Calls wait until `resume()`. */
  onSignIn: () => void;
  onResume: () => void;
  onLive: () => void;
  /** The screen itself never arrived (true), or it did after all (false). */
  onStuck: (stuck: boolean) => void;
  /** These rows are already on the page as HTML, so the app should not animate them in. */
  painted: boolean;
  onHeight: (px: number) => void;
};

export type Host = ReturnType<typeof createHost>;

const short = (s: string) => [...s].slice(0, MAX_NAME).join("");

export function createHost(o: HostOptions) {
  let eventId = 0;
  let rpcId = 0;
  let dead = false;
  let ready = false; // the app has said ui/notifications/initialized
  let live = false; // the app has drawn its first result
  let answered = false; // a first result (or failure) was sent to the app
  let current: { kind: Kind; product: string } | null = null;
  let wanted: { kind: Kind; product: string } | null = null;
  let run = 0;
  let waiting: (() => void)[] = [];
  const abort = new AbortController();

  const emit = (e: Omit<AppEvent, "id" | "at">) => {
    if (!dead) o.onEvent({ id: ++eventId, at: Date.now(), ...e });
  };

  /* ---------- to the server ---------- */

  async function post(message: Rpc): Promise<{ status: number; reply: Rpc }> {
    const headers: Record<string, string> = {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "mcp-protocol-version": "2025-11-25",
    };
    if (o.expired()) headers["x-demo-session"] = "expired";
    const call = new AbortController();
    const stop = () => call.abort();
    const timer = setTimeout(stop, TIMEOUT);
    abort.signal.addEventListener("abort", stop, { once: true });
    try {
      const res = await fetch("/mcp", {
        method: "POST",
        headers,
        body: JSON.stringify(message),
        credentials: "omit",
        signal: call.signal,
      });
      const raw = await res.text();
      const json = res.headers.get("content-type")?.includes("event-stream")
        ? raw.split("\n").filter((l) => l.startsWith("data:")).pop()!.slice(5)
        : raw;
      return { status: res.status, reply: JSON.parse(json) as Rpc };
    } finally {
      clearTimeout(timer);
      abort.signal.removeEventListener("abort", stop);
    }
  }

  /** One tool call. If the sign-in has expired it waits for the visitor and then asks again. */
  async function callTool(name: string, args: Json, say = true, stale = () => false): Promise<ToolResult> {
    let again = false;
    for (;;) {
      const message: Rpc = { jsonrpc: "2.0", id: ++rpcId, method: "tools/call", params: { name, arguments: args } };
      emit({
        dir: "to-server", method: "tools/call", tool: name, ok: true, payload: message,
        summary: again ? "Reconnected. Asking the server again." : "",
      });
      const t = performance.now();
      const base = { dir: "from-server" as const, method: "tools/call", tool: name };
      const ms = () => Math.max(1, Math.round(performance.now() - t));
      let got: Awaited<ReturnType<typeof post>>;
      try {
        got = await post(message);
      } catch {
        if (dead) throw new Gone();
        emit({ ...base, ms: ms(), ok: false, summary: say ? "The connection dropped" : "" });
        throw new RpcError(-32000, "Could not reach the server");
      }
      if (dead) throw new Gone();
      const took = ms();
      if (got.status === 401) {
        emit({ ...base, ms: took, ok: false, payload: got.reply, summary: "The sign-in expired, so the server refused the request." });
        o.onSignIn();
        await new Promise<void>((resolve) => waiting.push(resolve));
        if (dead || stale()) throw new Gone();
        again = true;
        continue;
      }
      if (got.reply.error) {
        emit({ ...base, ms: took, ok: false, payload: got.reply, summary: say ? "The server refused that request. Nothing was changed." : "" });
        throw new RpcError(got.reply.error.code, got.reply.error.message);
      }
      const result = got.reply.result as ToolResult;
      const ok = !result.isError;
      emit({ ...base, ms: took, ok, payload: got.reply, summary: say ? summarise(name, args, ok) : "" });
      return result;
    }
  }

  function summarise(name: string, args: Json, ok: boolean) {
    if (!ok) return "The server could not do that";
    const kind = args.kind as Kind;
    if (name === "list_attention") return DEMO[kind].found;
    const r = findRecord(kind, String(args.id));
    if (!r) return "";
    if (name === "get_record") return `Opened ${r.title}`;
    if (name === "draft_action") return `Drafted ${r.did}`;
    return `Approved ${r.did}`;
  }

  /* ---------- to the app ---------- */

  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-scripts"); // no allow-same-origin: it cannot touch this page
  frame.title = o.title;
  frame.className = "la-frame";

  function send(method: string, message: Omit<Rpc, "jsonrpc">, tool?: string) {
    if (dead) return;
    const full: Rpc = { jsonrpc: "2.0", ...message };
    frame.contentWindow?.postMessage(full, "*");
    emit({ dir: "to-app", method, tool, ok: !message.error, summary: "", payload: full });
  }
  const notify = (method: string, params: Json) => send(method, { method, params });

  /** Show `wanted` in the app: arguments first, then the server's real result. */
  async function show() {
    if (!ready || !wanted || dead) return;
    const next = wanted;
    const rename = current?.kind === next.kind;
    if (rename && current?.product === next.product) return;
    current = next;
    const mine = ++run;
    const stale = () => mine !== run;
    const args = { kind: next.kind, product: next.product };
    notify("ui/notifications/tool-input", { arguments: args });
    try {
      const result = await callTool("list_attention", args, !rename, stale);
      if (stale()) return;
      answered = true;
      notify("ui/notifications/tool-result", result as Json);
    } catch (e) {
      if (e instanceof Gone || stale()) return;
      answered = true;
      notify("ui/notifications/tool-cancelled", { reason: "The server could not be reached" });
    }
    // The app reports its size once it has drawn. If that never comes, show it anyway.
    setTimeout(goLive, 400);
  }
  /** Ask for the same list again. With an expired sign-in this gets a real 401, and the app keeps its place. */
  async function recheck() {
    if (!answered || !current || dead) return;
    const mine = run;
    const stale = () => mine !== run;
    try {
      const result = await callTool("list_attention", { ...current }, true, stale);
      if (!stale()) notify("ui/notifications/tool-result", result as Json);
    } catch {
      // The failure is already in the chat, and the app still shows what it had.
    }
  }
  function goLive() {
    if (live || dead) return;
    live = true;
    o.onLive();
  }

  /* ---------- from the app ---------- */

  async function onMessage(e: MessageEvent) {
    if (dead || e.source !== frame.contentWindow) return;
    const m = e.data as Rpc | null;
    if (!m || typeof m !== "object" || m.jsonrpc !== "2.0" || typeof m.method !== "string") return;
    const { id, method } = m;
    const p = (m.params ?? {}) as Json;
    const tool = method === "tools/call" ? String(p.name) : undefined;
    const said = method === "ui/message" ? messageText(p) : "";
    emit({ dir: "from-app", method, tool, ok: true, summary: said, payload: m });

    const ok = (result: unknown) => send(method, { id, result }, tool);
    const no = (code: number, message: string) => send(method, { id, error: { code, message } }, tool);

    switch (method) {
      case "ui/initialize":
        return ok({
          protocolVersion: PROTOCOL,
          hostInfo: { name: "huzair-homepage", version: "1.0.0" },
          hostCapabilities: { openLinks: {}, serverTools: {}, message: { text: {} }, updateModelContext: { text: {} } },
          hostContext: {
            theme: "light",
            displayMode: "inline",
            availableDisplayModes: ["inline"],
            platform: "web",
            locale: navigator.language,
            containerDimensions: { width: frame.clientWidth, maxHeight: 640 },
            alreadyPainted: o.painted && !answered,
          },
        });
      case "ui/notifications/initialized":
        ready = true;
        clearTimeout(handshake);
        o.onStuck(false);
        return void show();
      case "ui/notifications/size-changed":
        if (typeof p.height === "number") o.onHeight(Math.min(640, Math.max(320, Math.round(p.height))));
        if (answered) requestAnimationFrame(goLive);
        return;
      case "tools/call": {
        if (!tool || !TOOLS.includes(tool)) return no(-32602, "This app may not call that tool");
        try {
          return ok(await callTool(tool, (p.arguments ?? {}) as Json));
        } catch (err) {
          if (err instanceof Gone) return;
          return no(err instanceof RpcError ? err.code : -32603, err instanceof Error ? err.message : "Failed");
        }
      }
      case "ui/message":
        return said ? ok({}) : no(-32602, "Only short text messages are accepted");
      case "ui/update-model-context":
      case "ping":
        return ok({});
      case "ui/request-display-mode":
        return ok({ mode: "inline" });
      case "ui/open-link":
        return openLink(String(p.url)) ? ok({}) : no(-32602, "That link is not allowed");
      default:
        if (id !== undefined) no(-32601, "Method not found");
    }
  }

  function messageText(p: Json) {
    const first = Array.isArray(p.content) ? (p.content[0] as { type?: string; text?: unknown }) : null;
    return first?.type === "text" && typeof first.text === "string" ? first.text.slice(0, 200) : "";
  }

  function openLink(url: string) {
    try {
      const u = new URL(url);
      if (u.protocol !== "https:" || !LINK_HOSTS.includes(u.hostname)) return false;
      window.open(u, "_blank", "noopener,noreferrer");
      return true;
    } catch {
      return false;
    }
  }

  window.addEventListener("message", onMessage);
  /** Load the screen. A blocked frame gives no error of its own, so silence is the only sign. */
  let handshake: ReturnType<typeof setTimeout> | undefined;
  function load() {
    clearTimeout(handshake);
    const t = performance.now();
    handshake = setTimeout(() => {
      emit({
        dir: "from-server", method: "resources/read", tool: "list_attention", ok: false,
        ms: Math.round(performance.now() - t), summary: "The app's screen did not load.",
      });
      o.onStuck(true);
    }, HANDSHAKE);
    frame.src = "/mcp-view";
  }
  load();
  o.mount.append(frame);

  return {
    /** The visitor is still typing: the title follows every key, the server is not asked. */
    preview(kind: Kind, product: string) {
      if (!ready || current?.kind !== kind) return;
      notify("ui/notifications/tool-input-partial", { arguments: { kind, product: short(product) } });
    },
    show(kind: Kind, product: string) {
      wanted = { kind, product: short(product) };
      void show();
    },
    recheck,
    retry: load,
    /** Signed in again: every call that was waiting is sent once more. */
    resume() {
      o.onResume();
      const calls = waiting;
      waiting = [];
      calls.forEach((go) => go());
    },
    destroy() {
      if (ready) send("ui/resource-teardown", { id: "teardown", method: "ui/resource-teardown", params: {} });
      dead = true;
      clearTimeout(handshake);
      abort.abort();
      waiting.forEach((go) => go());
      waiting = [];
      window.removeEventListener("message", onMessage);
      frame.remove();
    },
  };
}
