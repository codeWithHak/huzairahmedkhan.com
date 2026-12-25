"use client";
// How it works: one question followed from the chat to the visitor's API and back, in three steps.
// With motion allowed, the drawing pins and the page scroll walks through the steps. Each change is a
// timed move, never scrubbed. With reduced motion or no JavaScript the same three frames are stacked.
// Either way there is one list of three headings.
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useHome } from "./store";
import { Diagram } from "./story/Diagram";
import { storyFor, USER } from "./story/data";
import "./Journey.css";

// Must match the media query in Journey.css.
const PINNED = "(prefers-reduced-motion: no-preference) and (scripting: enabled) and (min-height: 600px)";
const STEPS = 3;
// Each step covers one or two places of the drawing. A step with two plays the second by itself.
const FIRST = [0, 2, 3];
const LAST = [1, 2, 4];
const BEAT = [900, 0, 150];
// Where in the scroll each step starts and ends. The last one gets half: it has the most to show.
const FROM = [0, 0.2, 0.5];
const TO = [0.2, 0.5, 1];
// Where a step button scrolls to.
const STOP = [0.08, 0.34, 0.72];
const HOLD = 0.08;

export function Journey() {
  const { product, kind } = useHome();
  const story = useMemo(() => storyFor(kind, product), [kind, product]);
  const [step, setStep] = useState(0);
  const [place, setPlace] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [seen, setSeen] = useState(false);
  // The frame is about to let go: show the finished drawing.
  const [rest, setRest] = useState(false);
  const [said, setSaid] = useState("");
  const track = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(PINNED);
    const sync = () => setPinned(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // The first move waits until the drawing is on screen.
  useEffect(() => {
    const el = frame.current;
    if (!pinned || seen || !el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [pinned, seen]);

  useEffect(() => {
    if (!pinned || !seen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPlace(FIRST[step]);
    if (FIRST[step] === LAST[step]) return;
    if (rest) return setPlace(LAST[step]);
    const t = window.setTimeout(() => setPlace(LAST[step]), BEAT[step]);
    return () => window.clearTimeout(t);
  }, [step, pinned, seen, rest]);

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
      const p = Math.min(1, Math.max(0, -s.top / s.total));
      const i = p < TO[0] ? 0 : p < TO[1] ? 1 : 2;
      const at = i + (p - FROM[i]) / (TO[i] - FROM[i]);
      setRest(p > 0.96);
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

  // Only a step button or an arrow key speaks the step. Scrolling and typing a name stay silent.
  const go = useCallback(
    (i: number) => {
      const s = span();
      if (!s) return;
      const n = Math.min(STEPS - 1, Math.max(0, i));
      window.scrollTo({ top: window.scrollY + s.top + STOP[n] * s.total, behavior: "smooth" });
      setSaid(`Step ${n + 1} of ${STEPS}. ${story.steps[n].title}. ${story.steps[n].body}`);
    },
    [span, story],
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
        <p className="jr-lead">{USER} is an example user. This is the path her question takes.</p>
      </div>

      <div className="jr-track" ref={track}>
        <div className="jr-frame" ref={frame} data-rest={rest ? "" : undefined}>
          <div className="jr-in">
            <div className="jr-vis">
              <Diagram
                story={story}
                place={place}
                live={pinned}
                label="Drawing: the question goes from the chat to your MCP server, on to your API, and comes back as your screen."
              />
            </div>
            <div className="jr-cap">
              <nav className="jr-nav" aria-label="Steps" onKeyDown={onKey}>
                {story.steps.map((s, i) => (
                  <button
                    type="button"
                    key={s.title}
                    aria-current={i === step ? "step" : undefined}
                    tabIndex={i === step ? 0 : -1}
                    onClick={() => go(i)}
                  >
                    <span className="vh">{s.title}</span>
                  </button>
                ))}
              </nav>
              <ol className="jr-steps">
                {story.steps.map((s, i) => (
                  <li key={s.title} data-on={i === step ? "" : undefined}>
                    <div className="jr-txt">
                      <h3>{s.title}</h3>
                      <p>{s.body}</p>
                    </div>
                    <div className="jr-still">
                      <Diagram story={story} place={LAST[i]} label={`Drawing: ${s.title.toLowerCase()}.`} />
                    </div>
                  </li>
                ))}
              </ol>
              <p className="vh" role="status">
                {said}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
