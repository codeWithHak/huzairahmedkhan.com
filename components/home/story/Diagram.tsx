"use client";
// One drawing, five places. The lime slab is the question itself: it starts in the chat composer,
// becomes the tools/call message, picks up who is asking, comes back as rows, and opens as the app.
// Every place it has been keeps a quiet imprint, so cause and effect stay on one screen.
// The three steps of the section walk through these places (see Journey.tsx).
//
// Without `live` the drawing is a still frame (used for the stacked, reduced-motion version and for
// the first paint). With `live` one slab is drawn above the picture and moves between the places.
// Between places only transform, opacity and colour change, so nothing is laid out again.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { TOOL, TOOLS, USER, type Story } from "./data";

type Box = { x: number; y: number; w: number; h: number };

export const MOVE_SECONDS = 0.85;

// A lightly underdamped spring over 0..1, shared by the slab (JS) and the bands (CSS linear()).
const spring = (t: number) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const w = 11;
  const z = 0.78;
  const wd = w * Math.sqrt(1 - z * z);
  const raw = (s: number) => 1 - Math.exp(-z * w * s) * (Math.cos(wd * s) + ((z * w) / wd) * Math.sin(wd * s));
  return raw(t) / raw(1);
};
export const SPRING_CSS = `linear(${Array.from({ length: 41 }, (_, i) => spring(i / 40).toFixed(4)).join(",")})`;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function bodies(s: Story): ReactNode[] {
  return [
    <span className="jr-q" key="q">
      {s.question}
    </span>,
    <span className="jr-rpc" key="rpc">
      <span className="jr-rpc-b">
        <span>
          <i>method</i> &quot;tools/call&quot;
        </span>
        <span>
          <i>name</i> &quot;{TOOL}&quot;
        </span>
        <span>
          <i>arguments</i> {"{"} kind: &quot;{s.kind}&quot; {"}"}
        </span>
      </span>
    </span>,
    <span className="jr-id" key="id">
      <span className="jr-id-k">Signed in as</span>
      <span className="jr-id-a">
        {USER}, {s.role}
      </span>
      <span className="jr-id-k">Sees {s.scope} only</span>
    </span>,
    <span className="jr-rows" key="rows">
      {s.shown.map((r) => (
        <span className="jr-row" key={r.id}>
          <span>{r.title}</span>
          <span>{r.main}</span>
        </span>
      ))}
      {s.more > 0 && <span className="jr-more">and {s.more} more of hers</span>}
    </span>,
    <span className="jr-bar" key="bar">
      <span className="jr-bar-p">{s.product}</span>
      <span className="jr-bar-h">
        <span>{s.heading}</span>
        <span>
          {s.count} {s.noun.many}
        </span>
      </span>
    </span>,
  ];
}

const PLACES = 5;
// p3 = the question is at place 3; a2 = it has reached place 2 (or gone further).
const cls = (n: number) => `jr-stage p${n}${Array.from({ length: n }, (_, i) => ` a${i + 1}`).join("")}`;

export function Diagram({
  story: s,
  place,
  live = false,
  label,
}: {
  story: Story;
  /** 0 to 4: where the question is. */
  place: number;
  live?: boolean;
  label: string;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const slots = useRef<(HTMLElement | null)[]>([]);
  const [boxes, setBoxes] = useState<Box[] | null>(null);
  const body = bodies(s);

  // Where the slab sits at each place. Each one is laid out by CSS, so the drawing can be
  // different on a phone; this only reads the result, with transitions switched off.
  const measure = useCallback(() => {
    const el = stage.current;
    if (!el) return;
    const keep = el.className;
    el.dataset.measure = "";
    const b = el.getBoundingClientRect();
    const out: Box[] = [];
    for (let i = 0; i < PLACES; i++) {
      el.className = cls(i + 1);
      const a = slots.current[i]?.getBoundingClientRect();
      if (!a) return;
      out.push({ x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height });
    }
    el.className = keep;
    // Settle the restored state while transitions are still off, or the bands would replay a move.
    el.getBoundingClientRect();
    delete el.dataset.measure;
    setBoxes((prev) =>
      prev && prev.every((p, i) => Math.abs(p.x - out[i].x) + Math.abs(p.y - out[i].y) + Math.abs(p.w - out[i].w) + Math.abs(p.h - out[i].h) < 0.5)
        ? prev
        : out,
    );
  }, []);

  useIsoLayoutEffect(() => {
    if (!live) {
      setBoxes(null);
      return;
    }
    measure();
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [live, measure, s.product, s.kind]);

  // A new place moves the slab. A new measurement (resize, fonts) only puts it where it belongs.
  const [seen, setSeen] = useState({ place, boxes, moved: false });
  if (seen.place !== place || seen.boxes !== boxes) setSeen({ place, boxes, moved: seen.place !== place });
  const moved = seen.moved;

  const slot = (i: number) => ({
    className: `jr-slot jr-c${i + 1} jr-s${i + 1}`,
    ref: (n: HTMLElement | null) => {
      slots.current[i] = n;
    },
  });

  const on = boxes?.[place];
  const move = moved ? { duration: MOVE_SECONDS, ease: spring } : { duration: 0 };
  const ghosts = (n: number) => Array.from({ length: n }, (_, i) => <i key={i} />);

  return (
    <div
      ref={stage}
      className={cls(place + 1)}
      data-live={boxes ? "" : undefined}
      role="img"
      aria-label={label}
      style={{ ["--jr-spring" as string]: SPRING_CSS }}
    >
      <div className="jr-zone jr-chat">
        <p className="jr-zt">
          <b>The chat</b>
          <span className="jr-za">Claude or ChatGPT</span>
          <span className="jr-zb">{s.question}</span>
        </p>
        <div className="jr-composer">
          <div {...slot(0)}>{body[0]}</div>
          <svg className="jr-send" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="19.25" />
            <path d="M20 27V13M14 19l6-6 6 6" />
          </svg>
        </div>
        <div className="jr-app">
          <span className="jr-ph">
            <span>Waiting for {s.p}</span>
          </span>
          <span className="jr-paper" />
          <div {...slot(4)}>{body[4]}</div>
          <div className="jr-list">
            {s.shown.map((r) => (
              <span className="jr-li" key={r.id}>
                <span>{r.title}</span>
                <span>{r.main}</span>
              </span>
            ))}
          </div>
          <div className="jr-foot">
            <span className="jr-act">{s.action}</span>
            <span className="jr-draft">
              <span>
                Draft ready<span className="jr-x">, not sent</span>
              </span>
              <b>{s.approve}</b>
            </span>
          </div>
        </div>
      </div>

      <div className="jr-wire jr-w1">
        <span className="jr-chip">
          tools/call <b>{TOOL}</b>
        </span>
        <span className="jr-back">result + ui://</span>
      </div>

      <div className="jr-zone jr-server">
        <p className="jr-zt">
          <b>Your MCP server</b>
          <span className="jr-za">In your cloud</span>
          <span className="jr-zb">
            {USER}, {s.role}
          </span>
        </p>
        <div {...slot(1)}>{body[1]}</div>
        <div {...slot(2)}>{body[2]}</div>
        <p className="jr-tools">
          {TOOLS.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </p>
      </div>

      <div className="jr-wire jr-w2">
        <span className="jr-get">{s.get}</span>
      </div>

      <div className="jr-zone jr-api">
        <p className="jr-zt">
          <b>Your API</b>
          <span className="jr-za">Unchanged</span>
          <span className="jr-zb">
            {USER}&apos;s {s.count} {s.noun.many}
          </span>
        </p>
        <div className="jr-ghost jr-above">{ghosts(3)}</div>
        <div {...slot(3)}>{body[3]}</div>
        <div className="jr-ghost jr-held">
          <span className="jr-held-t">{s.others} stay here</span>
          {ghosts(9)}
        </div>
      </div>

      <span className="jr-lane jr-l1" />
      <span className="jr-lane jr-l1v" />
      <span className="jr-lane jr-l2a" />
      <span className="jr-lane jr-l2b" />
      <span className="jr-pulse">
        <i />
      </span>

      {boxes && on && (
        <div className="jr-over" aria-hidden="true">
          <motion.div className="jr-slab" initial={false} animate={{ x: on.x, y: on.y }} transition={move}>
            <svg className="jr-slab-bg" width="2" height="2" aria-hidden="true">
              <motion.rect
                initial={false}
                animate={{ width: on.w, height: on.h, rx: place === 4 ? 10 : 14 }}
                transition={move}
              />
            </svg>
            {boxes.map((b, i) => (
              <div
                key={i}
                className={`jr-slot jr-c${i + 1} jr-ride`}
                data-on={i === place ? "" : undefined}
                style={{ width: b.w, height: b.h }}
              >
                {body[i]}
              </div>
            ))}
          </motion.div>
        </div>
      )}
    </div>
  );
}
