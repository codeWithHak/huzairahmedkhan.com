"use client";
// The hero: a headline, a composer for the visitor's product name, and a chat with the real MCP App in it.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, Check, ChevronDown, CornerDownRight } from "lucide-react";
import { OFFER } from "@/lib/home/content";
import { DEMO, KINDS, type Kind } from "@/lib/home/demo-data";
import { MAX_NAME, useHome } from "./store";
import { LiveApp, MAIN_TOOL, triedPhrase, type AppEvent } from "./hero/bridge";
import { Elapsed } from "./hero/Elapsed";
import { MessageLog } from "./hero/MessageLog";
import { bursts } from "./hero/words";
import "./Hero.css";

type Act = { id: number; text: string; note?: boolean };
type Fly = { text: string; x: number; y: number; size: number; line: number; dx: number; dy: number; scale: number };
type Call = { start: number | null; ms: number | null; ok: boolean };

// Steps of one played conversation: 0 question, 1 tool call running, 2 app on screen, 3 reply.
const DONE = 3;
const FLIGHT = 0.66;
const EASE = [0.22, 1, 0.36, 1] as const;
const article = (label: string) => (/^[aeiou]/i.test(label) ? "an" : "a");

export function Hero() {
  const { name, product, named, setName, kind, setKind, addTried, bookingHref } = useHome();
  const reduce = useReducedMotion();

  // `auto` is the first play: everything is already in the HTML and CSS staggers it in.
  const [auto, setAuto] = useState(true);
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(DONE);
  const [call, setCall] = useState<Call>({ start: null, ms: null, ok: true });
  const [acts, setActs] = useState<Act[]>([]);
  const [log, setLog] = useState<AppEvent[]>([]);
  const [total, setTotal] = useState(0);
  const [expired, setExpired] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [fly, setFly] = useState<Fly | null>(null);
  const [landed, setLanded] = useState(0);
  const [said, setSaid] = useState("");
  // The app shows this kind. It changes when the new call goes out, not while the old screen is leaving.
  const [app, setApp] = useState<{ key: number; kind: Kind }>({ key: 0, kind });

  const stageRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<HTMLDivElement>(null);
  const actsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mirrorRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);
  const wantFlight = useRef(false);
  const seq = useRef(0);
  const stepRef = useRef(DONE);
  // What callbacks fired later should see.
  const latest = useRef({ kind, product, expired });
  useEffect(() => {
    latest.current = { kind, product, expired };
  });

  const demo = DEMO[kind];
  const answer = demo.answer(product);
  const words = useMemo(() => bursts(answer, auto ? 1.5 : 0), [answer, auto]);

  const go = useCallback((s: number) => {
    stepRef.current = s;
    setStep(s);
  }, []);
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  useEffect(() => clearTimers, [clearTimers]);

  /** The call went out: show the tool line. The app remounts and asks the server again. */
  const begin = useCallback((reload: boolean) => {
    go(1);
    setApp((a) => ({ key: a.key + (reload ? 1 : 0), kind: latest.current.kind }));
    setCall({ start: performance.now(), ms: null, ok: true });
    // If the server never answers, the app shows its own error. Don't leave the chat hanging.
    later(() => stepRef.current < DONE && go(DONE), 6000);
  }, [go, later]);

  const replay = useCallback(
    (withFlight: boolean, reload: boolean) => {
      clearTimers();
      setAuto(false);
      setActs([]);
      setExpired(false);
      setCall({ start: null, ms: null, ok: true });
      go(0);
      wantFlight.current = withFlight && !reduce;
      setRun((r) => r + 1);
      if (!wantFlight.current) later(() => begin(reload), reduce ? 0 : 420);
    },
    [begin, clearTimers, go, later, reduce],
  );

  // The signature move: the typed name leaves the composer and lands in the chat's title.
  useLayoutEffect(() => {
    if (run === 0) return;
    const stage = stageRef.current;
    const from = mirrorRef.current?.getBoundingClientRect();
    const to = titleRef.current?.getBoundingClientRect();
    if (!stage || !from || !to) return;
    const wide = window.matchMedia("(min-width: 960px)").matches;
    const gap = wide ? 84 : 12;
    const top = stage.getBoundingClientRect().top;
    // Phones: bring the chat to the top. Wide screens: only when its top is out of view.
    const move = !wide || top < gap - 4 || to.bottom > window.innerHeight - 40;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const y0 = window.scrollY;
    const y1 = move ? Math.max(0, Math.min(max, y0 + top - gap)) : y0;
    const shift = y1 - y0;
    if (!wantFlight.current) {
      if (shift) window.scrollTo({ top: y1, behavior: reduce ? "instant" : "smooth" });
      return;
    }
    wantFlight.current = false;
    const size = parseFloat(getComputedStyle(mirrorRef.current!).fontSize);
    const scale = parseFloat(getComputedStyle(titleRef.current!).fontSize) / size;
    setFly({
      text: mirrorRef.current!.textContent ?? "",
      x: from.left,
      y: from.top,
      size,
      line: from.height,
      dx: to.left - from.left,
      // The two lines of text have different heights; meet in the middle of the target line.
      dy: to.top - shift - from.top + (to.height - from.height * scale) / 2,
      scale,
    });
    if (shift) {
      const c = animate(y0, y1, {
        duration: FLIGHT,
        ease: EASE,
        onUpdate: (v) => window.scrollTo({ top: v, behavior: "instant" }),
      });
      return () => c.stop();
    }
  }, [run, reduce]);

  const onLand = useCallback(() => {
    setFly(null);
    setLanded((n) => n + 1);
    begin(true);
  }, [begin]);

  const onEvent = useCallback(
    (e: AppEvent) => {
      // Each app instance numbers its own messages from 1, so the log keeps its own count.
      const id = ++seq.current;
      setLog((l) => [...l, { ...e, id }].slice(-24));
      setTotal((n) => n + 1);
      if (e.tool === MAIN_TOOL) {
        if (e.dir === "to-server") setCall({ start: performance.now(), ms: null, ok: true });
        if (e.dir === "from-server") {
          setCall((c) => ({ start: c.start, ms: e.ms ?? 0, ok: e.ok }));
          if (stepRef.current === 1) {
            later(() => go(2), 320);
            later(() => {
              go(DONE);
              setSaid(DEMO[latest.current.kind].answer(latest.current.product));
            }, 760);
          }
        }
        if (e.ok && e.dir === "from-server") return;
      }
      // The app also says approvals out loud as a chat message; the server's own line already covers it.
      if (!e.summary || e.dir === "from-app") return;
      setActs((a) => [...a, { id, text: e.summary }]);
      if (!e.ok && latest.current.expired) addTried("saw a sign-in expire and recover");
      const phrase = triedPhrase(e, latest.current.kind);
      if (phrase) addTried(phrase);
    },
    [addTried, go, later],
  );

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    inputRef.current?.blur();
    replay(named, true);
  };
  const pickKind = (k: Kind) => {
    if (k === kind) return;
    setKind(k);
    replay(false, false);
  };
  const reset = () => {
    setName("");
    inputRef.current?.focus();
  };
  // Expiry is real: the next call the app makes gets a 401 from the server, and waits for Reconnect.
  const toggleExpiry = () => {
    if (expired) return setExpired(false);
    setExpired(true);
    setActs((a) => [...a, { id: ++seq.current, text: "Their sign-in just expired. Open anything in the app to see what happens.", note: true }]);
    // Bring the app and the line under it into view together.
    const top = appRef.current?.getBoundingClientRect().top ?? 0;
    const bottom = actsRef.current?.getBoundingClientRect().bottom ?? 0;
    if (top < 0 || bottom > window.innerHeight) {
      actsRef.current?.scrollIntoView({ behavior: reduce ? "instant" : "smooth", block: top < 0 ? "center" : "end" });
    }
  };

  const last = acts[acts.length - 1];
  const prev = acts[acts.length - 2];
  const older = Math.max(0, acts.length - 2);
  const show = (n: number) => auto || step >= n;
  const kindLabel = KINDS.find((k) => k.id === kind)!.label;

  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="hero-grid">
        <div className="hero-left">
          <div className="hero-copy">
            <h1 id="hero-h">
              Your users ask Claude and ChatGPT first. <span className="lime">I make your product answer.</span>
            </h1>
            <p className="hero-sub">
              I build MCP Apps: your own screens, data and actions, working inside the chat. Here&rsquo;s one. Put
              your name on it.
            </p>
          </div>

          <form className={`hero-comp${fly ? " is-flying" : ""}`} onSubmit={submit}>
            <label className="vh" htmlFor="hero-name">
              Your product&rsquo;s name
            </label>
            <div className="hero-comp-field">
              <input
                id="hero-name"
                ref={inputRef}
                className="hero-comp-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your product’s name"
                maxLength={MAX_NAME}
                autoComplete="off"
                autoCapitalize="words"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
              />
              <span className="hero-comp-mirror" ref={mirrorRef} aria-hidden="true">
                {name}
              </span>
              {named ? (
                <button type="button" className="hero-comp-reset" onClick={reset}>
                  Reset
                </button>
              ) : (
                <span className="hero-comp-caret" aria-hidden="true" />
              )}
            </div>
            <div className="hero-comp-row">
              <label className="hero-kind">
                <span className="hero-kind-pre">It&rsquo;s {article(kindLabel)}</span>
                <span className="hero-kind-pick">
                  <span className="hero-kind-now" aria-hidden="true">
                    {kindLabel}
                    <ChevronDown size={16} strokeWidth={2.2} />
                  </span>
                  <select
                    className="hero-kind-select"
                    aria-label="Product type"
                    value={kind}
                    onChange={(e) => pickKind(e.target.value as Kind)}
                  >
                    {KINDS.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.label}
                      </option>
                    ))}
                  </select>
                </span>
              </label>
              <button type="submit" className="hero-comp-send">
                Put it in the chat
                <ArrowUp size={18} strokeWidth={2.4} aria-hidden="true" />
              </button>
            </div>
          </form>

          <div className="hero-book">
            <a className="btn" href={bookingHref} target="_blank" rel="noopener">
              Book a free 30-minute call
            </a>
            <p>I build {OFFER.perMonth} MCP Apps a month. Next opening: January.</p>
          </div>
        </div>

        <div className={`hero-stage${auto ? " is-auto" : ""}`} id="app" ref={stageRef}>
          <p className="hero-title">
            <span
              key={landed}
              ref={titleRef}
              className={`hero-title-name lime${fly ? " is-away" : ""}${landed ? " is-landed" : ""}`}
            >
              {product}
            </span>
            <span className="hero-title-rest">, inside the chat</span>
          </p>

          <div className="hero-chat">
            <p className="hero-q" key={run}>
              <span className="vh">A user asks: </span>
              {demo.question}
            </p>

            <p className={`hero-tool${show(1) ? "" : " is-wait"}`}>
              <span className={`hero-tool-dot${call.ms != null ? " is-done" : ""}${call.ok ? "" : " is-bad"}`} aria-hidden="true">
                {call.ms != null && call.ok ? <Check size={13} strokeWidth={3} /> : null}
              </span>
              <span>
                <span className="vh">The assistant calls the tool </span>
                <code>{MAIN_TOOL}</code> on the MCP server
              </span>
              <span className="hero-tool-ms">
                <Elapsed start={call.start} ms={call.ms} />
              </span>
            </p>

            <div className={`hero-app${show(2) ? "" : " is-wait"}`} ref={appRef}>
              <LiveApp
                key={app.key}
                product={product}
                kind={auto ? kind : app.kind}
                expired={expired}
                onEvent={onEvent}
                onReconnect={() => setExpired(false)}
              />
            </div>

            {show(DONE) ? (
              <p className="hero-a">
                <span className="vh">The assistant replies: </span>
                {words.map((x, i) => (
                  <span key={i} className="hero-w" style={{ animationDelay: `${x.d}s` }}>
                    {x.w}{" "}
                  </span>
                ))}
              </p>
            ) : (
              <p className="hero-a is-wait" aria-hidden="true">
                {answer}
              </p>
            )}

            <div className="hero-acts" ref={actsRef} role="log" aria-label="What you did in the app">
              {last ? (
                <>
                  <p className={`hero-act${last.note ? " is-note" : ""}`} key={last.id}>
                    <CornerDownRight size={15} strokeWidth={2} aria-hidden="true" />
                    <span>{last.text}</span>
                  </p>
                  {prev ? (
                    <p className="hero-act is-old">
                      Before that: {prev.text}
                      {older > 0 ? ` (and ${older} more)` : ""}
                    </p>
                  ) : null}
                </>
              ) : (
                <p className="hero-act is-hint">
                  <CornerDownRight size={15} strokeWidth={2} aria-hidden="true" />
                  <span>Use the app. What you do is written back to the chat here.</span>
                </p>
              )}
            </div>
          </div>
          <p className="vh" aria-live="polite">
            {said}
          </p>

          <div className="hero-under">
            <p className="hero-honest">
              The app and the server are real and running now. The chat replies are scripted, and the data is made
              up.
            </p>
            <div className="hero-under-btns">
              <button type="button" className="hero-link" onClick={toggleExpiry} aria-pressed={expired}>
                {expired ? "Sign them back in" : "What happens when their sign-in expires?"}
              </button>
              <button
                type="button"
                className="hero-link"
                onClick={() => setShowLog((s) => !s)}
                aria-expanded={showLog}
                aria-controls="hero-log"
              >
                {showLog ? "Hide the messages" : "See the messages"}
              </button>
            </div>
            <div id="hero-log" className="hero-log" hidden={!showLog}>
              <MessageLog events={log} total={total} />
            </div>
          </div>
        </div>
      </div>

      {fly ? (
        <motion.span
          className="hero-fly lime"
          aria-hidden="true"
          style={{ left: fly.x, top: fly.y, fontSize: fly.size, lineHeight: `${fly.line}px` }}
          initial={{ x: 0, y: 0, scale: 1 }}
          animate={{ x: [0, 0, fly.dx], y: [0, -12, fly.dy], scale: [1, 1.08, fly.scale] }}
          transition={{ duration: FLIGHT, times: [0, 0.2, 1], ease: ["easeOut", EASE] }}
          onAnimationComplete={onLand}
        >
          {fly.text}
        </motion.span>
      ) : null}
    </section>
  );
}
