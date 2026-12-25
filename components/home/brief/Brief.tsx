"use client";
// The visitor's brief: what they can fill in, the lines the page fills in for them, and the three ways out.
// Used on the closing sheet ("close") and in the phone sheet ("sheet"). Empty parts are simply not shown.
import { useRef } from "react";
import { AnimatePresence, m, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { KINDS, type Kind } from "@/lib/home/demo-data";
import { fmt, fmtLong, iso, plan } from "@/lib/home/dates";
import { MAX_ASK, MAX_NAME, useHome } from "../store";
import { briefPrompt } from "./prompt";
import { useCopy } from "./useCopy";
import "./brief.css";

type Where = "close" | "sheet";

// A realistic first question for each kind of product, shown until they type their own.
const ASK_EXAMPLE: Record<Kind, string> = {
  crm: "Which renewals are at risk this quarter?",
  helpdesk: "Which customers have waited longest for a reply?",
  store: "Which orders are stuck before shipping?",
  projects: "What is blocking this week's release?",
};

const short = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
const sentence = (xs: string[]) =>
  xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

export function BriefFields({ at }: { at: Where }) {
  const { name, setName, kind, setKind, ask, setAsk } = useHome();
  const left = MAX_ASK - ask.length;
  return (
    <div className="brief-fields">
      <div className="brief-f is-name">
        <label htmlFor={`${at}-name`}>Product</label>
        <input
          id={`${at}-name`}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Its name"
          maxLength={MAX_NAME}
          autoComplete="off"
          autoCapitalize="words"
          spellCheck={false}
          enterKeyHint="done"
        />
      </div>
      <div className="brief-f is-kind">
        <label htmlFor={`${at}-kind`}>Type</label>
        <select id={`${at}-kind`} value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
          {KINDS.map((k) => (
            <option key={k.id} value={k.id}>
              {k.label}
            </option>
          ))}
        </select>
      </div>
      <div className="brief-f is-ask">
        <label htmlFor={`${at}-ask`}>
          What should your users be able to ask first? <span>Optional</span>
        </label>
        <textarea
          id={`${at}-ask`}
          rows={2}
          value={ask}
          onChange={(e) => setAsk(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), e.currentTarget.blur())}
          placeholder={ASK_EXAMPLE[kind]}
          maxLength={MAX_ASK}
          enterKeyHint="done"
          aria-describedby={`${at}-ask-left`}
        />
        <p id={`${at}-ask-left`} className="brief-left" aria-live="polite">
          {left <= 30 ? `${left} left` : ""}
        </p>
      </div>
    </div>
  );
}

/** The three Mondays, and every line the page has filled in. Lines slide in as they appear. */
export function BriefLines({ at }: { at: Where }) {
  const { options, start, startPicked, setStart, tried } = useHome();
  const reduce = useReducedMotion();
  const live = start && startPicked ? plan(start).live : null;
  const lines = [
    ...(live ? [{ k: "live", text: <>MCP server live by <b><time dateTime={iso(live)} aria-label={fmtLong(live)}>{fmt(live)}</time></b></> }] : []),
    ...(tried.length ? [{ k: "tried", text: <>In the live app you {sentence(tried)}</> }] : []),
  ];
  return (
    <div className="brief-plan">
      <fieldset className="brief-start">
        <legend>Start on a Monday</legend>
        <div className="brief-mondays">
          {(options.length ? options : [null, null, null]).map((o, i) => (
            <label key={i}>
              <input
                type="radio"
                name={`${at}-start`}
                className="vh"
                disabled={!o}
                checked={!!o && !!start && startPicked && iso(o) === iso(start)}
                onChange={() => o && setStart(o)}
              />
              <span>{o ? short(o) : "\u00a0"}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <ul className="brief-lines" aria-live="polite">
        <AnimatePresence initial={false}>
          {lines.map((l) => (
            <m.li
              key={l.k}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              {l.text}
            </m.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

function BookButton({ magnetic }: { magnetic?: boolean }) {
  const { bookingHref } = useHome();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLAnchorElement>(null);
  const spring = { stiffness: 250, damping: 20 };
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const tlx = useMotionValue(0);
  const tly = useMotionValue(0);
  const x = useSpring(tx, spring);
  const y = useSpring(ty, spring);
  const lx = useSpring(tlx, spring);
  const ly = useSpring(tly, spring);

  // The one magnetic button on the page: it leans toward a mouse, and does nothing for touch or reduced motion.
  // The style is always passed, so the server and the browser render the same thing.
  const move = (e: React.PointerEvent) => {
    if (!magnetic || reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    tx.set(dx * 0.1);
    ty.set(dy * 0.28);
    tlx.set(dx * 0.04);
    tly.set(dy * 0.1);
  };
  const leave = () => [tx, ty, tlx, tly].forEach((v) => v.set(0));

  if (!magnetic) {
    return (
      <a className="btn brief-book" href={bookingHref} target="_blank" rel="noopener">
        Book a free 30-minute call
      </a>
    );
  }
  return (
    <m.a
      ref={ref}
      className="btn brief-book"
      href={bookingHref}
      target="_blank"
      rel="noopener"
      style={{ x, y }}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <m.span style={{ x: lx, y: ly }}>Book a free 30-minute call</m.span>
    </m.a>
  );
}

export function BriefActions({ magnetic }: { magnetic?: boolean }) {
  const { named, product, kind, brief, whatsappHref, sharePath } = useHome();
  const { state, copy } = useCopy();
  const link = useCopy();
  const label = KINDS.find((k) => k.id === kind)!.label;
  const prompt = briefPrompt({ named, product, label, brief });

  return (
    <div className="brief-actions">
      <BookButton magnetic={magnetic} />
      <p className="brief-note">Your brief goes into the booking notes. You can edit it there.</p>
      <div className="brief-more">
        <button type="button" className="btn ghost brief-copy" onClick={() => copy(prompt)}>
          Copy this brief for your own AI
        </button>
        {named && (
          <button type="button" className="brief-wa" onClick={() => link.copy(window.location.origin + sharePath)}>
            {link.state === "copied" ? "Link copied" : link.state === "failed" ? "Copy was blocked" : `Copy a link to this page for ${product}`}
          </button>
        )}
        <a className="brief-wa" href={whatsappHref} target="_blank" rel="noopener">
          Or message me on WhatsApp
        </a>
      </div>
      <p className="brief-status" role="status">
        {state === "copied" && "Copied. Paste it into your own AI to think through your first tools."}
        {state === "failed" && "Your browser blocked the copy. Select the text below and copy it."}
      </p>
      {state === "failed" && (
        <textarea
          className="brief-manual"
          readOnly
          rows={6}
          value={prompt}
          aria-label="Your brief as a prompt"
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
    </div>
  );
}
