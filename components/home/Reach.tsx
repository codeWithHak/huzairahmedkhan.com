"use client";
// The cost of doing nothing: how many people are in the chat, who is already there,
// and the same question answered without and with the visitor's MCP App, side by side.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import { ALREADY_IN, REACH } from "@/lib/home/content";
import { DEMO, inSentence } from "@/lib/home/demo-data";
import { useHome } from "./store";
import "./Reach.css";

// Rough advance widths of Space Grotesk Bold in em, so the name is sized right before the browser
// has measured anything. The real width replaces the guess after the first layout.
const em = (s: string) => {
  let w = 0;
  for (const c of s) {
    if (c === " ") w += 0.24;
    else if ("iljI.,'!|".includes(c)) w += 0.27;
    else if ("ftr1-".includes(c)) w += 0.4;
    else if ("mw".includes(c)) w += 0.86;
    else if ("MW".includes(c)) w += 0.92;
    else if (c >= "A" && c <= "Z") w += 0.68;
    else if (c === "&" || c === "+") w += 0.7;
    else w += 0.59;
  }
  return Math.max(0.6, (w - 0.045 * s.length) * 1.06);
};

// Break the name into at most `max` lines so the longest line is as short as it can be.
function lines(words: string[], max: number): string[][] {
  if (max <= 1 || words.length <= 1) return [words];
  let best: string[][] = [words];
  let bestW = em(words.join(" "));
  for (let i = 1; i < words.length; i++) {
    const rest = lines(words.slice(i), max - 1);
    const all = [words.slice(0, i), ...rest];
    const w = Math.max(...all.map((l) => em(l.join(" "))));
    if (w < bestW - 0.01) {
      best = all;
      bestW = w;
    }
  }
  return best;
}
const widest = (ls: string[][]) => Math.max(...ls.map((l) => em(l.join(" "))));
const breaksAfter = (ls: string[][]) => {
  const out = new Set<number>();
  let n = 0;
  for (const l of ls.slice(0, -1)) {
    n += l.length;
    out.add(n - 1);
  }
  return out;
};

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Reach() {
  const { product, kind } = useHome();
  const demo = DEMO[kind];
  const p = inSentence(product);

  // The name, as big as the line allows.
  const fit = useMemo(() => {
    const words = product.split(" ").filter(Boolean);
    const one = [words];
    const phone = em(product) > 4.6 ? lines(words, 3) : one;
    const wide = em(product) > 9.5 ? lines(words, 2) : one;
    return { words, phone: breaksAfter(phone), wide: breaksAfter(wide), wp: widest(phone), ww: widest(wide) };
  }, [product]);
  const nameEl = useRef<HTMLSpanElement>(null);
  const [real, setReal] = useState<{ for: string; wide: boolean; w: number } | null>(null);
  useIsoLayoutEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const read = () => {
      const el = nameEl.current;
      if (!el) return;
      const size = parseFloat(getComputedStyle(el).fontSize);
      // offsetWidth, not the bounding box: the name may be mid-way through a size change.
      if (size > 0) setReal({ for: product, wide: mq.matches, w: el.offsetWidth / size + 0.02 });
    };
    read();
    document.fonts?.ready.then(read).catch(() => {});
    mq.addEventListener("change", read);
    return () => mq.removeEventListener("change", read);
  }, [product]);
  const wp = real && real.for === product && !real.wide ? real.w : fit.wp;
  const ww = real && real.for === product && real.wide ? real.w : fit.ww;

  // When a letter changes the size, the name eases from the size it had to the size it now has.
  // Only a transform moves, so nothing around it is laid out twice.
  const last = useRef<{ size: number; text: string } | null>(null);
  useIsoLayoutEffect(() => {
    const el = nameEl.current;
    if (!el) return;
    const size = parseFloat(getComputedStyle(el).fontSize);
    const was = last.current;
    last.current = { size, text: product };
    if (!was || !size || !el.animate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const running = el.getAnimations().filter((a) => a.id === "rc-fit");
    const m = running.length ? new DOMMatrixReadOnly(getComputedStyle(el).transform).a : 1;
    const from = (was.size * m) / size;
    if (Math.abs(from - 1) < 0.004) return;
    running.forEach((a) => a.cancel());
    const a = el.animate([{ transform: `scale(${from})` }, { transform: "none" }], { duration: 520, easing: EASE });
    a.id = "rc-fit";
  });

  const count = demo.records.length;
  const sum = demo.records.reduce((n, r) => n + r.amount, 0);
  const what = demo.found.replace(/^Found \d+ /, "");
  const others = `${ALREADY_IN.slice(0, -1).join(", ")} and ${ALREADY_IN[ALREADY_IN.length - 1]}`;
  let n = 0;

  return (
    <section className="rc" id="reach" aria-labelledby="rc-h">
      <div className="wrap">
        <p className="rc-stat">
          <span className="rc-num">
            {REACH.value} {REACH.unit}
          </span>
          <span className="rc-line">
            {REACH.line}{" "}
            <a href={REACH.href} target="_blank" rel="noopener">
              {REACH.source}
            </a>
          </span>
        </p>

        <h2 className="rc-h" id="rc-h">
          <span className="rc-in">{others} are already in the chat.</span>{" "}
          <span className="lime rc-out">
            <span className="vh">{product}</span>
            <span
              className="rc-name"
              ref={nameEl}
              aria-hidden="true"
              style={{ ["--wp" as string]: wp.toFixed(3), ["--ww" as string]: ww.toFixed(3) }}
            >
              {fit.words.map((w, i) => (
                <span key={i}>
                  {Array.from(w).map((c) => {
                    const k = n++;
                    return (
                      <span className="rc-ch" key={`${k}${c}`}>
                        {c}
                      </span>
                    );
                  })}
                  {i < fit.words.length - 1 && (
                    <span className={`rc-gap${fit.phone.has(i) ? " p" : ""}${fit.wide.has(i) ? " w" : ""}`}> </span>
                  )}
                </span>
              ))}
            </span>{" "}
            <span className="rc-yet">isn&apos;t yet.</span>
          </span>
        </h2>

        <div className="rc-vs">
          <h3 className="rc-vs-h">The same question, with and without your MCP App.</h3>
          <div className="rc-two">
            <div className="rc-side rc-no">
              <p className="rc-tag">Without your MCP App</p>
              <p className="rc-q">{demo.question}</p>
              <p className="rc-say">
                I can&apos;t see inside {p}, so I can&apos;t answer that. Export the {demo.noun.many}, paste them in, and I&apos;ll
                go through them with you.
              </p>
              <p className="rc-act">The assistant can&apos;t reach {p}, so your user gets no answer.</p>
            </div>
            <div className="rc-side rc-yes">
              <p className="rc-tag">With your MCP App</p>
              <p className="rc-q">{demo.question}</p>
              <p className="rc-figs">
                <span>
                  <b>
                    <NumberFlow value={count} />
                  </b>{" "}
                  {what}
                </span>
                <span>
                  <b>
                    <NumberFlow value={sum} prefix={demo.total.prefix} />
                  </b>{" "}
                  {demo.total.suffix.trim()}
                </span>
              </p>
              <p className="rc-say">{demo.answer(product)}</p>
              <p className="rc-act">
                The answer opens on {p === product ? `${product}’s` : "your"} own screen. Your user can {demo.action.label.toLowerCase()} in one click.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
