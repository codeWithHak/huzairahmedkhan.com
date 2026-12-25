"use client";
// How it works: one question followed from the chat to the visitor's API and back, in five steps.
// With motion allowed, the drawing pins and the page scroll walks through the steps. Each change is a
// timed move, never scrubbed. With reduced motion or no JavaScript the same five frames are stacked.
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useHome } from "./store";
import { Diagram } from "./story/Diagram";
import { storyFor, USER } from "./story/data";
import "./Journey.css";

// Must match the media query in Journey.css.
const PINNED = "(prefers-reduced-motion: no-preference) and (scripting: enabled) and (min-height: 600px)";
const STEPS = 5;
// Scroll progress 0..1 maps to LEAD..STEPS, so the first step is already there when the drawing pins.
const LEAD = 0.4;
const HOLD = 0.1;

export function Journey() {
  const { product, kind } = useHome();
  const story = useMemo(() => storyFor(kind, product), [kind, product]);
  const [step, setStep] = useState(0);
  const [pinned, setPinned] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(PINNED);
    const sync = () => setPinned(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const span = useCallback(() => {
    const t = track.current;
    const f = frame.current;
    if (!t || !f) return null;
    const top = t.getBoundingClientRect().top;
    const stickyTop = parseFloat(getComputedStyle(f).top) || 0;
    return { top: top - stickyTop, total: Math.max(1, t.offsetHeight - f.offsetHeight) };
  }, []);

  useEffect(() => {
    if (!pinned) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const s = span();
      if (!s) return;
      const at = LEAD + Math.min(1, Math.max(0, -s.top / s.total)) * (STEPS - LEAD);
      setStep((cur) => {
        if (at >= cur + 1 + HOLD) return Math.min(STEPS - 1, Math.floor(at - HOLD));
        if (at < cur - HOLD) return Math.max(0, Math.floor(at + HOLD));
        return cur;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pinned, span]);

  const go = useCallback(
    (i: number) => {
      const s = span();
      if (!s) return;
      const n = Math.min(STEPS - 1, Math.max(0, i));
      const p = (n + 0.5 - LEAD) / (STEPS - LEAD);
      window.scrollTo({ top: window.scrollY + s.top + Math.max(0, p) * s.total, behavior: "smooth" });
    },
    [span],
  );

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    // Count from the focused step, so quick presses add up before the scroll has caught up.
    const all = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    const n = Math.min(STEPS - 1, Math.max(0, (at < 0 ? step : at) + d));
    go(n);
    all[n]?.focus({ preventScroll: true });
  };

  return (
    <section className="jr" id="how" aria-labelledby="jr-h">
      <div className="wrap jr-head">
        <h2 id="jr-h">
          Follow one question. <span className="lime">From the chat to your API and back.</span>
        </h2>
        <p className="jr-lead">
          {USER} is a made-up {story.role} who uses {story.p}. The path her question takes is real.
        </p>
      </div>

      <div className="jr-pin">
        <div className="jr-track" ref={track}>
          <div className="jr-frame" ref={frame}>
            <div className="jr-vis">
              <Diagram story={story} step={step} live={pinned} />
            </div>
            <div className="jr-cap">
              <div className="jr-caps" aria-live="polite">
                {story.steps.map((s, i) => (
                  <div className="jr-capi" key={s.title} data-on={i === step ? "" : undefined} aria-hidden={i !== step}>
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                    {story.steps[i + 1] && <p className="jr-next">Next: {story.steps[i + 1].title}</p>}
                  </div>
                ))}
              </div>
              <nav className="jr-nav" aria-label="Steps" onKeyDown={onKey}>
                {story.steps.map((s, i) => (
                  <button
                    type="button"
                    key={s.title}
                    aria-current={i === step ? "step" : undefined}
                    tabIndex={i === step ? 0 : -1}
                    onClick={() => go(i)}
                  >
                    <span className="jr-nav-t">{s.title}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>
      </div>

      <ol className="jr-static wrap">
        {story.steps.map((s, i) => (
          <li key={s.title}>
            <div className="jr-static-cap">
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
            <div className="jr-static-vis">
              <Diagram story={story} step={i} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
