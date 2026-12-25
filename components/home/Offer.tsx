"use client";
import { useMemo, useState } from "react";
import NumberFlow from "@number-flow/react";
import { OFFER, STARTING_PRICE } from "@/lib/home/content";
import { addDays, fmtLong, iso, plan } from "@/lib/home/dates";
import { useHome } from "./store";
import "./Offer.css";

const WEEKS = 7; // the first open Monday's week through the end of the latest plan; fixed so the height never changes
const DAY = 86_400_000;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY);
const wd = (d: Date) => d.toLocaleDateString("en-US", { weekday: "short" });
const mon = (d: Date) => d.toLocaleDateString("en-US", { month: "short" });
const monthDay = (d: Date) => d.toLocaleDateString("en-US", { month: "long", day: "numeric" });
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

type Key = (typeof OFFER.milestones)[number]["key"];
const KEYS = OFFER.milestones.map((m) => m.key);

// What each date is called. `before` stands in for the date until the visitor's clock is known (and without JavaScript).
const STEP: Record<Key, { name: string; before: string; mark: string }> = {
  kickoff: { name: "Kickoff", before: "A Monday", mark: "Kickoff" },
  demo: { name: "You try it", before: `Day ${OFFER.demoDay}`, mark: "You try it" },
  live: { name: "It goes live", before: `Day ${OFFER.liveDay}`, mark: "Goes live" },
  fixes: { name: "Fixes until", before: "Two weeks more", mark: "Fixes end" },
};

// The day each line of OFFER.included lands on, in the same order as that list.
const LANDS: Key[] = ["kickoff", "demo", "live", "live", "live", "live", "fixes"];

type Seg = { row: number; from: number; to: number };

/** Runs of days, one per week row, between two day offsets from the kickoff Monday. */
function runs(from: number, to: number, workingOnly: boolean): Seg[] {
  const out: Seg[] = [];
  for (let i = from; i <= to; i++) {
    const row = Math.floor(i / 7);
    const col = i % 7;
    if (workingOnly && col > 4) continue;
    const last = out[out.length - 1];
    if (last && last.row === row && last.to === col - 1) last.to = col;
    else out.push({ row, from: col, to: col });
  }
  return out;
}

export function Offer() {
  const { product, start, startPicked, setStart, options, bookingHref } = useHome();
  const [hot, setHot] = useState<Key | null>(null);
  const ready = !!start && options.length > 0;

  const cal = useMemo(() => {
    if (!start || !options.length) return null;
    const first = options[0];
    let monthDue = true;
    const cells = Array.from({ length: WEEKS * 7 }, (_, i) => {
      const d = addDays(first, i);
      if (d.getDate() === 1) monthDue = true;
      const weekend = i % 7 > 4;
      const month = monthDue && !weekend ? mon(d) : null;
      if (month) monthDue = false;
      return { key: iso(d), n: d.getDate(), weekend, month, opt: options.find((o) => iso(o) === iso(d)) ?? null };
    });
    const p = plan(start);
    const at = { kickoff: 0, demo: daysBetween(start, p.demo), live: daysBetween(start, p.live), fixes: daysBetween(start, p.fixesEnd) };
    return {
      today: new Date(),
      cells,
      p,
      at,
      shift: Math.round(daysBetween(first, start) / 7),
      rows: Math.floor(at.fixes / 7) + 1,
      build: runs(0, at.live, true),
      fix: runs(at.live + 1, at.fixes - 1, false),
    };
  }, [start, options]);

  // Which way the plan last moved, so the leading edge of the sweep goes first.
  const [down, setDown] = useState(true);
  const pick = (o: Date) => {
    if (cal) {
      const to = Math.round(daysBetween(options[0], o) / 7);
      if (to !== cal.shift) setDown(to > cal.shift);
    }
    setStart(o);
  };

  const dates: Record<Key, Date> | null = cal
    ? { kickoff: cal.p.kickoff, demo: cal.p.demo, live: cal.p.live, fixes: cal.p.fixesEnd }
    : null;
  const hover = (k: Key) => ({
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setHot(k),
    onPointerLeave: () => setHot(null),
  });
  // Each piece of the plan moves on its own, a beat after the one ahead of it.
  const lag = (row: number) => (cal ? (down ? cal.rows - 1 - row : row) : 0);
  const today = cal?.today;

  // Keep any name inside the headline: its longest word, and a scale for long names.
  const longest = Math.max(7, ...product.split(/\s+/).map((w) => w.length + 2));
  const fit = { "--w": longest, "--k": Math.min(1, 58 / (45 + product.length)).toFixed(3) } as React.CSSProperties;

  return (
    <section id="offer" className="offer" aria-labelledby="offer-title">
      <div className="wrap">
        <h2 id="offer-title" style={fit}>
          Pick a Monday.{" "}
          <span className="lime">
            {product}&rsquo;s MCP server is live{" "}
            {cal ? <>by {monthDay(cal.p.live)}.</> : "two weeks later."}
          </span>
        </h2>
        <p className="offer-plain">{OFFER.screens}</p>

        <div className="offer-plan">
          <div className={`offer-cal${ready ? " is-ready" : ""}`}>
            <fieldset className="offer-pick">
              <legend>Start on</legend>
              <div className="offer-opts">
                {(options.length ? options : [null, null, null]).map((o, i) => (
                  <label key={i} className="offer-opt">
                    <input
                      type="radio"
                      name="offer-start"
                      className="vh"
                      disabled={!o}
                      checked={!!o && !!start && iso(o) === iso(start)}
                      onChange={() => o && pick(o)}
                      onClick={() => o && pick(o)}
                    />
                    <span>
                      <small>Monday</small>
                      <b>{o ? `${mon(o)} ${o.getDate()}` : "\u00a0"}</b>
                    </span>
                  </label>
                ))}
              </div>
              <p className="offer-today">{today ? `Today is ${wd(today)}, ${mon(today)} ${today.getDate()}` : "\u00a0"}</p>
            </fieldset>

            <div className="offer-grid" aria-hidden="true">
              <div className="offer-head">
                {WEEKDAYS.map((w, i) => (
                  <span key={w} className={i > 4 ? "is-off" : undefined}>
                    {w}
                  </span>
                ))}
              </div>
              <div className="offer-days">
                {(cal?.cells ?? Array.from({ length: WEEKS * 7 }, (_, i) => ({ key: String(i), n: 0, weekend: i % 7 > 4, month: null, opt: null }))).map((c) => (
                  <span
                    key={c.key}
                    className={`offer-day${c.weekend ? " is-off" : ""}${c.opt ? " is-opt" : ""}`}
                    onClick={c.opt ? () => pick(c.opt!) : undefined}
                  >
                    {c.n > 0 && <b>{c.n}</b>}
                    {c.month && <i>{c.month}</i>}
                  </span>
                ))}

                {cal && (
                  <>
                    <div className="offer-bands" style={{ "--shift": cal.shift, "--rows": cal.rows } as React.CSSProperties}>
                      {cal.build.map((s) => (
                        <span key={`b${s.row}`} className="offer-build" style={{ gridRow: s.row + 1, gridColumn: `${s.from + 1} / ${s.to + 2}`, "--lag": lag(s.row) } as React.CSSProperties} />
                      ))}
                      {cal.fix.map((s) => (
                        <span key={`f${s.row}`} className="offer-fix" style={{ gridRow: s.row + 1, gridColumn: `${s.from + 1} / ${s.to + 2}`, "--lag": lag(s.row) } as React.CSSProperties} />
                      ))}
                    </div>
                    <div className="offer-marks" style={{ "--shift": cal.shift, "--rows": cal.rows } as React.CSSProperties}>
                      {OFFER.milestones.map((m) => {
                        const i = cal.at[m.key];
                        const row = Math.floor(i / 7);
                        const opt = options.find((o) => iso(o) === iso(dates![m.key]));
                        return (
                          <span
                            key={m.key}
                            className={`offer-mark is-${m.key}${hot === m.key ? " is-hot" : ""}${opt && m.key !== "kickoff" ? " is-opt" : ""}`}
                            style={{ gridRow: row + 1, gridColumn: (i % 7) + 1, "--lag": lag(row) } as React.CSSProperties}
                            onClick={opt ? () => pick(opt) : undefined}
                            {...hover(m.key)}
                          >
                            <b>
                              <NumberFlow value={dates![m.key].getDate()} />
                            </b>
                            <i>{STEP[m.key].mark}</i>
                          </span>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>
            <p className="offer-key">
              <span className="offer-key-build">Working days</span>
              <span className="offer-key-fix">Two weeks of fixes</span>
              <span className="offer-key-off">Weekends are skipped</span>
            </p>
          </div>

          <div className="offer-gets">
            <h3>What you get with the MCP server</h3>
            <ol className="offer-steps" data-hot={hot ?? undefined}>
              {KEYS.map((k) => {
                const d = dates?.[k];
                return (
                  <li
                    key={k}
                    className={`offer-step is-${k}${hot === k ? " is-hot" : ""}`}
                    tabIndex={0}
                    {...hover(k)}
                    onFocus={() => setHot(k)}
                    onBlur={() => setHot(null)}
                    onClick={() => setHot((h) => (h === k ? null : k))}
                  >
                    <p className="offer-when">
                      <span className="offer-tag">{STEP[k].name}</span>
                      {d ? (
                        <time className="lime" dateTime={iso(d)} aria-label={fmtLong(d)}>
                          {wd(d)}, {mon(d)} <NumberFlow value={d.getDate()} />
                        </time>
                      ) : (
                        <span className="offer-soon">{STEP[k].before}</span>
                      )}
                    </p>
                    <ul>
                      {OFFER.included.map(([t, body], i) =>
                        LANDS[i] === k ? (
                          <li key={t}>
                            <b>{t}</b>
                            <span>{body}</span>
                          </li>
                        ) : null,
                      )}
                    </ul>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div className="offer-ask">
          <p className="offer-safe">
            <span>It runs in your cloud.</span> <span>The code is yours from day one.</span>{" "}
            <span>You try it on day {OFFER.demoDay}.</span>
          </p>
          <div className="offer-book">
            <p className="offer-price">MCP servers start at ${STARTING_PRICE}.</p>
            <p className="offer-needs">
              I need three things from you: {lower(OFFER.needs[0])}, {lower(OFFER.needs[1])} and {lower(OFFER.needs[2])}.
            </p>
            <a className="btn" href={bookingHref} target="_blank" rel="noopener">
              {startPicked && start ? `Book a call to start ${monthDay(start)}` : "Book a free 30-minute call"}
            </a>
            <p className="offer-cap">
              {OFFER.price} I take on {OFFER.perMonth} builds a month. Next opening: {OFFER.nextOpening}.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
