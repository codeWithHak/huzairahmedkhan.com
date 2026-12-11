"use client";

import { useState } from "react";
import { BOOKING_HREF, BOOKING_IS_CALENDAR, whatsappHref } from "@/lib/home-content";
import { WHOZY_LIMITS, handoffText } from "@/lib/whozy-handoff";

type Sketch = {
  say: string;
  tools: { name: string; what: string }[] | null;
  question: string | null;
  product: string | null;
};

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; sketch: Sketch }
  | { kind: "fallback"; message: string };

const EXAMPLE =
  "We run a scheduling tool for clinics. Customers ask which slots are free, who cancelled this week, and to move a booking.";

const bookingProps = BOOKING_IS_CALENDAR
  ? { href: BOOKING_HREF }
  : { href: BOOKING_HREF, target: "_blank", rel: "noopener noreferrer" };

// Whozy sketches a Claude connector for the visitor's product. When the API
// is off or fails, the visitor can still send their words to Huzair.
export default function Whozy() {
  const [text, setText] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = text.trim();
    if (value.length < 3 || state.kind === "loading") return;
    setState({ kind: "loading" });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30_000);
    try {
      const res = await fetch("/api/whozy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: value }),
        signal: controller.signal,
      });
      if (res.ok) {
        setState({ kind: "done", sketch: (await res.json()) as Sketch });
        return;
      }
      setState({
        kind: "fallback",
        message:
          res.status === 429
            ? "That's a lot of questions in a short time. Send your idea to Huzair and he'll reply himself."
            : "Whozy can't answer right now. Send your idea to Huzair and he'll reply himself.",
      });
    } catch {
      setState({ kind: "fallback", message: "Whozy didn't answer in time. Send your idea to Huzair and he'll reply himself." });
    } finally {
      clearTimeout(timer);
    }
  }

  const sketch = state.kind === "done" ? state.sketch : null;
  const sendHref = whatsappHref(
    sketch?.product ? handoffText(sketch.product, sketch.tools) : `Hi Huzair, I found your site. Our product: ${text.trim()}`,
  );
  const showHandoff = (sketch && sketch.product) || state.kind === "fallback";

  return (
    <div className="rounded-lg border border-[#222] bg-[#0a0a0a] p-6 md:p-8">
      <form onSubmit={submit}>
        <label htmlFor="whozy-input" className="mb-3 block text-lg font-semibold text-white">
          What does your product do, and what do your customers ask it most?
        </label>
        <textarea
          id="whozy-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={WHOZY_LIMITS.chars}
          rows={3}
          placeholder={EXAMPLE}
          className="w-full resize-y rounded-md border border-[#333] bg-black p-4 text-base text-white placeholder:text-gray-600 focus:border-[#BFE600] focus:outline-none"
        />
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            data-cta="whozy-sketch"
            disabled={state.kind === "loading" || text.trim().length < 3}
            className="rounded-md bg-[#BFE600] px-6 py-3 text-base font-semibold text-black transition-colors hover:bg-[#d4ff1a] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {state.kind === "loading" ? "Sketching..." : "Sketch my connector"}
          </button>
          <p className="text-sm text-gray-500">Ideas to talk through, not a quote. Nothing is saved.</p>
        </div>
      </form>

      <div aria-live="polite" className="mt-6">
        {sketch && (
          <div className="space-y-5">
            <p className="text-lg leading-relaxed text-gray-200">{sketch.say}</p>
            {sketch.tools && (
              <ul className="space-y-3">
                {sketch.tools.map((t) => (
                  <li key={t.name} className="rounded-md border border-[#222] p-4">
                    <code className="font-[family-name:var(--font-mono)] text-sm text-[#BFE600]">{t.name}</code>
                    <p className="mt-1 leading-relaxed text-gray-300">{t.what}</p>
                  </li>
                ))}
              </ul>
            )}
            {sketch.question && (
              <p className="leading-relaxed text-gray-300">
                <span className="font-semibold text-white">Huzair would ask: </span>
                {sketch.question}
              </p>
            )}
          </div>
        )}
        {state.kind === "fallback" && <p className="text-lg leading-relaxed text-gray-200">{state.message}</p>}

        {showHandoff && (
          <div className="mt-6 flex flex-wrap gap-4">
            <a
              href={sendHref}
              target="_blank"
              rel="noopener noreferrer"
              data-cta="whozy-send"
              className="rounded-md border border-[#BFE600] px-6 py-3 text-base font-semibold text-[#BFE600] transition-colors hover:bg-[#BFE600] hover:text-black"
            >
              Send this to Huzair
            </a>
            {BOOKING_IS_CALENDAR && (
              <a
                {...bookingProps}
                data-cta="whozy-book"
                className="rounded-md bg-[#BFE600] px-6 py-3 text-base font-semibold text-black transition-colors hover:bg-[#d4ff1a]"
              >
                Book a 20-minute call
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
