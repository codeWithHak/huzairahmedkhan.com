"use client";
// The cost of doing nothing: how many people are in the chat, who is already there,
// and the same question asked with and without the visitor's MCP App.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ALREADY_IN, REACH } from "@/lib/home/content";
import { DEMO, inSentence, totalLine } from "@/lib/home/demo-data";
import { MAX_NAME, useHome } from "./store";
import { TOOL } from "./story/data";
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

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Reach() {
  const { product, name, named, setName, kind } = useHome();
  const demo = DEMO[kind];
  const p = inSentence(product);
  const reduce = useReducedMotion();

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
      if (size > 0) setReal({ for: product, wide: mq.matches, w: el.getBoundingClientRect().width / size + 0.02 });
    };
    read();
    document.fonts?.ready.then(read).catch(() => {});
    mq.addEventListener("change", read);
    return () => mq.removeEventListener("change", read);
  }, [product]);
  const wp = real && real.for === product && !real.wide ? real.w : fit.wp;
  const ww = real && real.for === product && real.wide ? real.w : fit.ww;

  // Keep the field in place once they start typing in it.
  const [typedHere, setTypedHere] = useState(false);
  const ask = !named || typedHere;

  // Without or with: starts on "without", and shows the difference once when it scrolls into place.
  const [on, setOn] = useState<"without" | "with">("without");
  const chosen = useRef(false);
  const chat = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = chat.current;
    if (!el || reduce) return;
    let t = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        t = window.setTimeout(() => {
          if (!chosen.current) setOn("with");
        }, 1600);
      },
      { threshold: 0.7 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, [reduce]);
  const pick = (v: "without" | "with") => {
    chosen.current = true;
    setOn(v);
  };

  const rows = demo.records.slice(0, 3);
  const more = demo.records.length - rows.length;
  const others = `${ALREADY_IN.slice(0, -1).join(", ")} and ${ALREADY_IN[ALREADY_IN.length - 1]}`;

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
            <span
              className="rc-name"
              ref={nameEl}
              style={{ ["--wp" as string]: wp.toFixed(3), ["--ww" as string]: ww.toFixed(3) }}
            >
              {fit.words.map((w, i) => (
                <span key={i}>
                  {w}
                  {i < fit.words.length - 1 && (
                    <span className={`rc-gap${fit.phone.has(i) ? " p" : ""}${fit.wide.has(i) ? " w" : ""}`}> </span>
                  )}
                </span>
              ))}
            </span>{" "}
            <span className="rc-yet">isn&apos;t yet.</span>
          </span>
        </h2>

        {ask && (
          <label className="rc-ask">
            <span className="vh">Your product&apos;s name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setTypedHere(true);
                setName(e.target.value);
              }}
              placeholder="Type your product's name"
              maxLength={MAX_NAME}
              autoComplete="off"
              autoCapitalize="words"
              spellCheck={false}
              enterKeyHint="done"
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
            />
          </label>
        )}

        <div className="rc-vs">
          <fieldset className="rc-tog">
            <legend className="rc-leg">Ask the same question twice.</legend>
            <div className="rc-opts">
            <label className="rc-opt">
              <input type="radio" name="rc-on" value="without" checked={on === "without"} onChange={() => pick("without")} />
              <span className="rc-opt-t">Without your MCP App</span>
              <span className="rc-opt-d">The assistant can&apos;t see inside {p}.</span>
            </label>
            <label className="rc-opt">
              <input type="radio" name="rc-on" value="with" checked={on === "with"} onChange={() => pick("with")} />
              <span className="rc-opt-t">With your MCP App</span>
              <span className="rc-opt-d">It answers from {p}&apos;s own data, on your own screen.</span>
            </label>
            </div>
          </fieldset>

          <div className="rc-chat" ref={chat}>
            <p className="rc-user">{demo.question}</p>
            <div className="rc-ans">
              <div className="rc-a rc-a-without" aria-hidden={on !== "without"}>
                <p>
                  I can&apos;t see inside {p} from here, so I can&apos;t answer that. If you export the {demo.noun.many} and
                  paste them in, I can go through them with you.
                </p>
                <p className="rc-none">{product} isn&apos;t connected</p>
              </div>
              <div className="rc-a rc-a-with" aria-hidden={on !== "with"}>
                <p className="rc-tool">
                  Asked <span className="lime">{p}</span> with <code>{TOOL}</code>
                </p>
                <p>{demo.answer(product)}</p>
                <div className="rc-app">
                  <p className="rc-app-h">
                    <b>{demo.heading}</b>
                    <span>{totalLine(kind)}</span>
                  </p>
                  {rows.map((r) => (
                    <p className="rc-row" key={r.id}>
                      <span>
                        <b>{r.title}</b>
                        <span>{r.sub}</span>
                      </span>
                      <span>
                        <b>{r.main}</b>
                        <span>{r.side}</span>
                      </span>
                    </p>
                  ))}
                  {more > 0 && (
                    <p className="rc-more">
                      and {more} more {demo.noun.many}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
