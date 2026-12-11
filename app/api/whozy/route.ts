import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { WHOZY_LIMITS, WHOZY_SYSTEM, WhozyReply } from "@/lib/whozy";

// One sketch per request, returned as checked JSON. The key stays on the
// server. Without ANTHROPIC_API_KEY this route answers 503 and the widget
// offers WhatsApp with the visitor's own words instead.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_MODEL = "claude-opus-5-5";

const Body = z.object({ text: z.string().trim().min(3).max(WHOZY_LIMITS.chars) });

/* A small per-address limit so one visitor cannot run up the bill. It lives
   in memory, so it counts per server instance. Move it to a shared store
   (Vercel KV, Upstash) if traffic grows. */
const WINDOW_MS = 10 * 60_000;
const MAX_IN_WINDOW = 6;
const hits = new Map<string, number[]>();

function allowed(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_IN_WINDOW) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

let client: Anthropic | null = null;

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return json({ error: "off" }, 503);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allowed(ip)) return json({ error: "slow_down" }, 429);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "bad_request" }, 400);

  const model = process.env.WHOZY_MODEL || DEFAULT_MODEL;
  // Fixed address on purpose, so a stray ANTHROPIC_BASE_URL never gets the key.
  client ??= new Anthropic({ baseURL: "https://api.anthropic.com" });

  try {
    const res = await client.beta.messages.create({
      model,
      max_tokens: 16000,
      // Thinking is always on for this model; low effort keeps the reply quick.
      output_config: { effort: "low", format: zodOutputFormat(WhozyReply) },
      // If a safety check declines the request, the API re-runs it on a
      // fallback model in the same call. Only the default model takes this.
      ...(model === DEFAULT_MODEL
        ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }
        : {}),
      system: [{ type: "text", text: WHOZY_SYSTEM, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: `The visitor writes:\n${parsed.data.text}` }],
    });

    if (res.stop_reason === "refusal") return json({ error: "declined" }, 422);

    const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    let data: unknown = null;
    try {
      data = JSON.parse(text);
    } catch {
      return json({ error: "bad_reply" }, 502);
    }
    const reply = WhozyReply.safeParse(data);
    if (!reply.success) return json({ error: "bad_reply" }, 502);

    // Trim to what the widget can show.
    const tools =
      reply.data.tools
        ?.slice(0, 5)
        .map((t) => ({ name: t.name.trim().slice(0, 40), what: t.what.trim().slice(0, 160) }))
        .filter((t) => t.name && t.what) ?? null;
    return json({
      say: reply.data.say.trim().slice(0, 260),
      tools: tools && tools.length ? tools : null,
      question: reply.data.question?.trim().slice(0, 200) || null,
      product: reply.data.product?.trim().slice(0, 200) || null,
    });
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) return json({ error: "off" }, 503);
    if (err instanceof Anthropic.RateLimitError) return json({ error: "slow_down" }, 429);
    if (err instanceof Anthropic.APIError) return json({ error: "upstream" }, 502);
    return json({ error: "network" }, 502);
  }
}
