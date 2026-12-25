"use client";
// The visitor's brief: two fields they can edit, the lines the page filled in, and the three ways out.
// Used on the closing sheet and in the phone sheet.
import { useId, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { WHATSAPP_URL } from "@/lib/home/content";
import { KINDS, type Kind } from "@/lib/home/demo-data";
import { MAX_NAME, useHome } from "../store";
import { briefPrompt } from "./prompt";
import { useCopy } from "./useCopy";
import "./brief.css";

export function BriefFields() {
  const { name, setName, kind, setKind } = useHome();
  const id = useId();
  return (
    <div className="brief-fields">
      <label htmlFor={`${id}n`}>Product</label>
      <input
        id={`${id}n`}
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your product's name"
        maxLength={MAX_NAME}
        autoComplete="off"
        autoCapitalize="words"
        spellCheck={false}
        enterKeyHint="done"
      />
      <label htmlFor={`${id}k`}>Type</label>
      <select id={`${id}k`} value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
        {KINDS.map((k) => (
          <option key={k.id} value={k.id}>
            {k.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Everything in the brief after the product line, plus a nudge for each part still missing. */
export function BriefLines({ onNavigate }: { onNavigate?: () => void }) {
  const { brief, tried, startPicked } = useHome();
  const lines = brief.slice(1).map((l) => {
    const i = l.indexOf(": ");
    return i < 0 ? { k: "", v: l } : { k: l.slice(0, i), v: l.slice(i + 2) };
  });
  return (
    <ul className="brief-lines">
      {lines.map((l) => (
        <li key={l.k}>
          <b>{l.k}</b>
          <span>{l.v}</span>
        </li>
      ))}
      {!tried.length && (
        <li className="is-open">
          <b>Tried on the page</b>
          <span>
            Nothing yet.{" "}
            <a href="#hero" onClick={onNavigate}>
              Try the live app
            </a>
          </span>
        </li>
      )}
      {!startPicked && (
        <li className="is-open">
          <b>Preferred start</b>
          <span>
            Not picked yet.{" "}
            <a href="#offer" onClick={onNavigate}>
              Pick a Monday
            </a>
          </span>
        </li>
      )}
    </ul>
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
  const on = magnetic && !reduce;

  // The one magnetic button on the page: it leans toward a mouse, and does nothing for touch.
  const move = (e: React.PointerEvent) => {
    if (!on || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    tx.set(dx * 0.12);
    ty.set(dy * 0.3);
    tlx.set(dx * 0.05);
    tly.set(dy * 0.1);
  };
  const leave = () => [tx, ty, tlx, tly].forEach((v) => v.set(0));

  return (
    <motion.a
      ref={ref}
      className="brief-book"
      href={bookingHref}
      target="_blank"
      rel="noopener"
      style={on ? { x, y } : undefined}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <motion.span style={on ? { x: lx, y: ly } : undefined}>Book this call</motion.span>
    </motion.a>
  );
}

export function BriefActions({ magnetic }: { magnetic?: boolean }) {
  const { named, product, kind, brief } = useHome();
  const { state, copy } = useCopy();
  const label = KINDS.find((k) => k.id === kind)!.label;
  const prompt = briefPrompt({ named, product, label, brief });

  return (
    <div className="brief-actions">
      <BookButton magnetic={magnetic} />
      <p className="brief-note">Your brief goes into the booking notes. You can edit it there.</p>
      <div className="brief-more">
        <button type="button" className="brief-copy" onClick={() => copy(prompt)}>
          Copy as a prompt
        </button>
        <a className="brief-wa" href={WHATSAPP_URL} target="_blank" rel="noopener">
          Or message me on WhatsApp
        </a>
      </div>
      <p className="brief-status" role="status">
        {state === "copied" && "Copied. Paste it into your own assistant to think through your first tools."}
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
