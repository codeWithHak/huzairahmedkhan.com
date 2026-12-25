"use client";
// The hero: a headline, a composer for the visitor's product name, and a chat with the real MCP App in it.
import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { animate, m, useReducedMotion } from "framer-motion";
import { ArrowUp, Check, ChevronDown, CornerDownRight } from "lucide-react";
import { ADD_TO_CLAUDE_URL, OFFER } from "@/lib/home/content";
import { DEMO, KINDS, leftLine, type Kind } from "@/lib/home/demo-data";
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
const FLIGHT = 0.58;
const TYPE = 0.4;
/** How long the chat waits for the app's first answer before it says so. */
const PATIENCE = 8000;
const COULD_NOT_LOAD = "The live app couldn\u2019t load, so there is no answer to show.";
const EASE = [0.22, 1, 0.36, 1] as const;
const article = (label: string) => (/^[aeiou]/i.test(label) ? "an" : "a");

/** The record a tool call is about. */
const recordId = (e: AppEvent) =>
  (e.payload as { params?: { arguments?: { id?: string } } })?.params?.arguments?.id ?? "";

export function Hero() {
  const { name, product, named, linkedName, setName, kind, setKind, addTried, bookingHref } = useHome();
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
  // Records the visitor approved in this run of the app.
  const [approved, setApproved] = useState<string[]>([]);
  const [showLog, setShowLog] = useState(false);
  const [fly, setFly] = useState<Fly | null>(null);
  const [landed, setLanded] = useState(0);
  const [said, setSaid] = useState("");
  const [failed, setFailed] = useState(false);
  // How much of the question is typed so far. Null: all of it.
  const [typed, setTyped] = useState<number | null>(null);
  const [typeRun, setTypeRun] = useState(0);
  // The app shows this kind. It changes when the new call goes out, not while the old screen is leaving.
  const [app, setApp] = useState<{ key: number; kind: Kind }>({ key: 0, kind });

  const stageRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mirrorRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);
  const wantFlight = useRef(false);
  const seq = useRef(0);
  const stepRef = useRef(DONE);
  const recovering = useRef(false);
  const approving = useRef("");
  // What callbacks fired later should see.
  const latest = useRef({ kind, product, expired, question: DEMO[kind].question });
  useEffect(() => {
    latest.current = { kind, product, expired, question: DEMO[kind].question };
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

  /** The app's first screen did not arrive. Stop the clock and say so; the reply is not played. */
  const fail = useCallback(() => {
    setCall((c) => (c.ms != null && !c.ok ? c : { start: c.start, ms: c.start == null ? 0 : performance.now() - c.start, ok: false }));
    setFailed(true);
    setSaid(COULD_NOT_LOAD);
    go(DONE);
  }, [go]);

  /** The call goes out: show the tool line. The app asks the server for the kind on screen now. */
  const begin = useCallback((reload: boolean) => {
    go(1);
    // From here the app follows the chosen kind. If that is the kind it already shows, nothing
    // would be asked, so it starts again instead.
    setApp((a) => ({ key: a.key + (reload || a.kind === latest.current.kind ? 1 : 0), kind: latest.current.kind }));
    setCall({ start: performance.now(), ms: null, ok: true });
    later(() => stepRef.current < DONE && fail(), PATIENCE);
  }, [fail, go, later]);

  const replay = useCallback(
    (withFlight: boolean, reload: boolean) => {
      clearTimers();
      setAuto(false);
      setActs([]);
      setApproved([]);
      setExpired(false);
      setFailed(false);
      setFly(null);
      recovering.current = false;
      setCall({ start: null, ms: null, ok: true });
      // While the old screen leaves, the app keeps the kind it is showing.
      if (stepRef.current !== 0) setApp((a) => ({ ...a, kind: latest.current.kind }));
      go(0);
      setTyped(0);
      wantFlight.current = withFlight && !reduce;
      setRun((r) => r + 1);
      if (!wantFlight.current) {
        setTypeRun((n) => n + 1);
        later(() => begin(reload), reduce ? 0 : TYPE * 1000 + 20);
      }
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
    setTypeRun((n) => n + 1);
    later(() => begin(true), TYPE * 1000 - 100);
  }, [begin, later]);

  // The question is typed into the chat.
  useEffect(() => {
    if (typeRun === 0) return;
    const len = latest.current.question.length;
    const c = animate(0, len, {
      duration: reduce ? 0 : TYPE,
      ease: "linear",
      onUpdate: (v) => setTyped(Math.max(1, Math.round(v))),
      onComplete: () => setTyped(null),
    });
    return () => c.stop();
  }, [typeRun, reduce]);

  // A blinking caret promises that typing works. On a keyboard, a letter typed anywhere lands in the composer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      if (e.key.length !== 1 || !/[\p{L}\p{N}]/u.test(e.key)) return;
      const at = document.activeElement;
      if (at && at !== document.body && at !== document.documentElement) return;
      const input = inputRef.current;
      if (!input || input.value) return;
      const r = input.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) return;
      input.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onEvent = useCallback(
    (e: AppEvent) => {
      // Each app instance numbers its own messages from 1, so the log keeps its own count.
      const id = ++seq.current;
      setLog((l) => [...l, { ...e, id }].slice(-24));
      setTotal((n) => n + 1);
      // Only a call that works after Reconnect counts as having seen the recovery.
      if (recovering.current && e.dir === "from-server") {
        recovering.current = false;
        if (e.ok) addTried("saw a sign-in expire and recover");
      }
      if (e.tool === MAIN_TOOL) {
        if (e.dir === "to-server") setCall({ start: performance.now(), ms: null, ok: true });
        if (e.dir === "from-server") {
          setCall((c) => ({ start: c.start, ms: e.ms ?? 0, ok: e.ok }));
          // A 401 while the sign-in is expired is the demo working. Anything else: the app has no first screen.
          if (!e.ok && !latest.current.expired) fail();
          if (e.ok) setFailed(false);
          if (e.ok && stepRef.current === 1) {
            later(() => go(2), 320);
            later(() => {
              go(DONE);
              setSaid(DEMO[latest.current.kind].answer(latest.current.product));
            }, 760);
          }
        }
        if (e.ok && e.dir === "from-server") return;
      }
      if (e.tool === "approve_action") {
        if (e.dir === "to-server") approving.current = recordId(e);
        else if (e.ok && approving.current) setApproved((a) => [...a, approving.current]);
      }
      // The app also says approvals out loud as a chat message; the server's own line already covers it.
      if (!e.summary || e.dir === "from-app") return;
      setActs((a) => [...a, { id, text: e.summary }]);
      const phrase = triedPhrase(e, latest.current.kind);
      if (phrase) addTried(phrase);
    },
    [addTried, fail, go, later],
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
  // On a phone the keyboard covers the chat. Lift the page so the name is seen arriving in it.
  const onFocus = () => {
    if (window.matchMedia("(min-width: 960px)").matches) return;
    later(() => {
      const form = inputRef.current?.form;
      const target = appRef.current;
      const vv = window.visualViewport;
      if (!form || !target || document.activeElement !== inputRef.current) return;
      const floor = (vv ? vv.offsetTop + vv.height : window.innerHeight) - 8;
      const want = target.getBoundingClientRect().top + 60 - floor;
      const room = form.getBoundingClientRect().top - (vv?.offsetTop ?? 0) - 8;
      const by = Math.min(want, room);
      if (by > 4) window.scrollBy({ top: by, behavior: reduce ? "instant" : "smooth" });
    }, 380);
  };
  // The Reconnect dialog opens inside the app. Bring it into view, clear of the header and the booking bar.
  const toDialog = useCallback(
    (d: Element) => {
      const r = d.getBoundingClientRect();
      if (r.top < 76 || r.bottom > window.innerHeight - 84)
        d.scrollIntoView({ block: "center", behavior: reduce ? "instant" : "smooth" });
    },
    [reduce],
  );
  // Expiry is real: the app asks the server again at once, gets a 401, and waits for Reconnect.
  const expire = () => {
    if (!expired) return setExpired(true);
    const d = appRef.current?.querySelector("[role=dialog]");
    if (d) toDialog(d);
  };
  const onReconnect = useCallback(() => {
    recovering.current = true;
    setExpired(false);
  }, []);

  const last = acts[acts.length - 1];
  const prev = acts[acts.length - 2];
  const older = Math.max(0, acts.length - 2);
  const show = (n: number) => auto || step >= n;
  const kindLabel = KINDS.find((k) => k.id === kind)!.label;
  const q = demo.question;

  return (
    <section className={`hero${approved.length ? " has-approved" : ""}`} id="hero" aria-labelledby="hero-h">
      <div className="wrap">
        <div className="hero-head">
          <h1 id="hero-h">
            <span>Your users ask Claude and ChatGPT.</span> <span className={`lime${linkedName && linkedName.length > 18 ? " is-long" : ""}`}>I make {linkedName ?? "your product"} answer.</span>
          </h1>
        </div>

        <div className="hero-grid">
          <div className="hero-left">
            <p className="hero-sub">
              {/* Decorative here: the name is in the sentence and the full portrait comes later. */}
              <Image className="hero-face" src="/home/img/huzair-face.webp" alt="" width={56} height={56} unoptimized priority />
              <span>
                I&rsquo;m Huzair Ahmed Khan, an MCP server and MCP Apps developer. I put products like yours inside
                Claude and ChatGPT. Type your product&rsquo;s name and try it.
              </span>
            </p>

            <form className={`hero-comp${fly ? " is-flying" : ""}`} onSubmit={submit}>
              <label className="vh" htmlFor="hero-name">
                Your product&rsquo;s name
              </label>
              <div className="hero-comp-field">
                <input
                  id="hero-name"
                  name="for"
                  ref={inputRef}
                  className="hero-comp-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onFocus={onFocus}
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
                      name="type"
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
              <p>
                You leave the call with the first tools I&rsquo;d build, dates and a fixed price. I take on {OFFER.perMonth} builds a month. Next opening: {OFFER.nextOpening}.
              </p>
            </div>

            <div className="hero-under">
              <p className="hero-honest">
                The app and the MCP server are real and running now. The chat replies are scripted, and the data
                is made up.
              </p>
              <div className="hero-under-btns">
                <button type="button" className="hero-link" onClick={expire}>
                  What if a user&rsquo;s sign-in expires?
                </button>
                <button
                  type="button"
                  className="hero-link"
                  onClick={() => setShowLog((s) => !s)}
                  aria-expanded={showLog}
                  aria-controls="hero-log"
                >
                  {showLog ? "Hide the MCP messages" : "See the MCP messages"}
                </button>
                <a className="hero-link" href={ADD_TO_CLAUDE_URL} target="_blank" rel="noopener">
                  Add this demo to your own Claude
                </a>
              </div>
              <div id="hero-log" className="hero-log" hidden={!showLog}>
                <MessageLog events={log} total={total} />
              </div>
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
              {approved.length === 0 ? <span className={`hero-title-hint${named ? " is-named" : ""}`}>Open a {demo.noun.one}</span> : null}
            </p>

            <div className="hero-chat">
              <p className={`hero-q${typed === 0 ? " is-wait" : ""}`} key={typeRun}>
                <span className="vh">A user asks: </span>
                {typed == null ? (
                  q
                ) : (
                  <>
                    {q.slice(0, typed)}
                    <span className="hero-q-rest">{q.slice(typed)}</span>
                  </>
                )}
              </p>

              <p className={`hero-tool${show(1) ? "" : " is-wait"}`}>
                <span
                  className={`hero-tool-dot${call.ms != null ? " is-done" : ""}${call.ok ? "" : " is-bad"}`}
                  aria-hidden="true"
                >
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
                  kind={step === 0 ? app.kind : kind}
                  expired={expired}
                  onEvent={onEvent}
                  onReconnect={onReconnect}
                  onBlocked={toDialog}
                />
              </div>

              <div className="hero-tail">
              {failed ? (
                <p className="hero-a is-failed">{COULD_NOT_LOAD}</p>
              ) : approved.length ? (
                <p className="hero-a is-done" key={approved.length}>
                  <span className="vh">The assistant replies: </span>
                  Approved. {leftLine(kind, approved)}
                </p>
              ) : show(DONE) ? (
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

              {approved.length && !failed ? (
                <div className="hero-next">
                  <p>Your users could do this in {named ? product : "your product"}, without leaving the chat.</p>
                  <a className="btn" href={bookingHref} target="_blank" rel="noopener">
                    Book a free 30-minute call
                  </a>
                </div>
              ) : null}
              <div className="hero-acts" role="log" aria-label="What you did in the app" hidden={approved.length > 0 && !failed}>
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
                ) : failed ? null : (
                  <p className="hero-act is-hint">
                    <CornerDownRight size={15} strokeWidth={2} aria-hidden="true" />
                    <span>Open a {demo.noun.one}. What you do in the app shows up here.</span>
                  </p>
                )}
              </div>
              </div>
            </div>
            <p className="vh" aria-live="polite">
              {said}
            </p>
          </div>
        </div>
      </div>

      {fly ? (
        <m.span
          key={run}
          className="hero-fly lime"
          aria-hidden="true"
          style={{ left: fly.x, top: fly.y, fontSize: fly.size, lineHeight: `${fly.line}px` }}
          initial={{ x: 0, y: 0, scale: 1 }}
          animate={{ x: [0, 0, fly.dx], y: [0, -10, fly.dy], scale: [1, 1.08, fly.scale] }}
          transition={{ duration: FLIGHT, times: [0, 0.18, 1], ease: ["easeOut", EASE] }}
          onAnimationComplete={onLand}
        >
          {fly.text}
        </m.span>
      ) : null}
    </section>
  );
}
