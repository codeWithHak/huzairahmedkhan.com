"use client";
import { useMemo, useState } from "react";
import NumberFlow from "@number-flow/react";
import { OFFER } from "@/lib/home/content";
import { addDays, fmtLong, iso, plan } from "@/lib/home/dates";
import { useHome } from "./store";
import "./Offer.css";

const WEEKS = 9; // today's week through the end of the latest plan; fixed so the height never changes
const DAY = 86_400_000;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY);
const mondayOf = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));
const wd = (d: Date) => d.toLocaleDateString("en-US", { weekday: "short" });
const mon = (d: Date) => d.toLocaleDateString("en-US", { month: "short" });
const monthDay = (d: Date) => d.toLocaleDateString("en-US", { month: "long", day: "numeric" });

type Key = (typeof OFFER.milestones)[number]["key"];

// Shown until the visitor's clock is known, and as the small tag afterwards.
const STEP: Record<Key, { tag: string; before: string; mark: string }> = {
  kickoff: { tag: "Day 0", before: "A Monday", mark: "Kickoff" },
  demo: { tag: `Day ${OFFER.demoDay}`, before: "A week in", mark: "You try it" },
  live: { tag: `Day ${OFFER.liveDay}`, before: "Two weeks in", mark: "It goes live" },
  fixes: { tag: "Fixes until", before: "Two weeks more", mark: "Fixes end" },
};

const INCLUDED = [
  ["6 to 8 tools", "Shaped around what your users ask most."],
  ["Sign-in as the user", "Each person sees only what your server lets them see."],
  ["Drafts wait for approval", "A change is drafted first. A person approves it."],
  ["An audit log", "Every change is logged."],
  ["It runs in your cloud", "The code and the IP are yours from day one."],
  ["Setup steps for your users", "Written so they can follow them alone."],
  ["Two weeks of fixes", "I stay on after it goes live."],
] as const;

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
  const { product, start, setStart, options, bookingHref } = useHome();
  const [hot, setHot] = useState<Key | null>(null);
  const ready = !!start && options.length > 0;

  const cal = useMemo(() => {
    if (!start || !options.length) return null;
    const today = addDays(new Date(), 0);
    const first = mondayOf(today);
    const todayAt = daysBetween(first, today);
    let monthDue = true;
    const cells = Array.from({ length: WEEKS * 7 }, (_, i) => {
      const d = addDays(first, i);
      if (d.getDate() === 1) monthDue = true;
      const weekend = i % 7 > 4;
      const month = monthDue && !weekend ? mon(d) : null;
      if (month) monthDue = false;
      return { key: iso(d), n: d.getDate(), weekend, past: i < todayAt, today: i === todayAt, month };
    });
    const p = plan(start);
    const at = { kickoff: 0, demo: daysBetween(start, p.demo), live: daysBetween(start, p.live), fixes: daysBetween(start, p.fixesEnd) };
    return {
      cells,
      p,
      at,
      shift: Math.round(daysBetween(first, start) / 7),
      rows: Math.floor(at.fixes / 7) + 1,
      build: runs(0, at.live, true),
      fix: runs(at.live + 1, at.fixes - 1, false),
    };
  }, [start, options]);

  const dates: Record<Key, Date> | null = cal
    ? { kickoff: cal.p.kickoff, demo: cal.p.demo, live: cal.p.live, fixes: cal.p.fixesEnd }
    : null;
  const opening = options[0]?.toLocaleDateString("en-US", { month: "long" }) ?? "January";
  const hover = (k: Key | null) => ({
    onPointerEnter: () => setHot(k),
    onPointerLeave: () => setHot(null),
  });

  return (
    <section id="offer" className="offer" aria-labelledby="offer-title">
      <div className="wrap">
        <h2 id="offer-title">
          Pick a Monday.{" "}
          <span className="lime">
            {product} is live{" "}
            {cal ? <>by {monthDay(cal.p.live)}.</> : "two weeks later."}
          </span>
        </h2>

        <div className="offer-plan">
          <div className={`offer-cal${ready ? " is-ready" : ""}`}>
            <fieldset className="offer-pick">
              <legend>Start on</legend>
              <div className="offer-opts">
                {(options.length ? options : [null, null, null]).map((o, i) => (
                  <label key={o ? iso(o) : i} className="offer-opt">
                    <input
                      type="radio"
                      name="offer-start"
                      className="vh"
                      disabled={!o}
                      checked={!!o && !!start && iso(o) === iso(start)}
                      onChange={() => o && setStart(o)}
                      onClick={() => o && setStart(o)}
                    />
                    <span>
                      <small>Monday</small>
                      <b>{o ? `${mon(o)} ${o.getDate()}` : "\u00a0"}</b>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="offer-grid" aria-hidden="true" data-hot={hot ?? undefined}>
              <div className="offer-head">
                {WEEKDAYS.map((w, i) => (
                  <span key={w} className={i > 4 ? "is-off" : undefined}>
                    {w}
                  </span>
                ))}
              </div>
              <div className="offer-days">
                {(cal?.cells ?? Array.from({ length: WEEKS * 7 }, (_, i) => ({ key: String(i), n: 0, weekend: i % 7 > 4, past: false, today: false, month: null }))).map((c) => (
                  <span
                    key={c.key}
                    className={`offer-day${c.weekend ? " is-off" : ""}${c.past ? " is-past" : ""}${c.today ? " is-today" : ""}`}
                  >
                    {c.n > 0 && <b>{c.n}</b>}
                    {c.month && <i>{c.month}</i>}
                    {c.today && <i>Today</i>}
                  </span>
                ))}

                {cal && (
                  <>
                    <div className="offer-bands" style={{ "--shift": cal.shift, "--rows": cal.rows } as React.CSSProperties}>
                      {cal.build.map((s) => (
                        <span key={`b${s.row}`} className="offer-build" style={{ gridRow: s.row + 1, gridColumn: `${s.from + 1} / ${s.to + 2}` }} />
                      ))}
                      {cal.fix.map((s) => (
                        <span key={`f${s.row}`} className="offer-fix" style={{ gridRow: s.row + 1, gridColumn: `${s.from + 1} / ${s.to + 2}` }} />
                      ))}
                    </div>
                    <div className="offer-marks" style={{ "--shift": cal.shift, "--rows": cal.rows } as React.CSSProperties}>
                      {OFFER.milestones.map((m) => {
                        const i = cal.at[m.key];
                        return (
                          <span
                            key={m.key}
                            className={`offer-mark is-${m.key}${hot === m.key ? " is-hot" : ""}`}
                            style={{ gridRow: Math.floor(i / 7) + 1, gridColumn: (i % 7) + 1 }}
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

          <ol className="offer-steps" data-hot={hot ?? undefined}>
            {OFFER.milestones.map((m) => {
              const d = dates?.[m.key];
              return (
                <li
                  key={m.key}
                  className={`offer-step is-${m.key}${hot === m.key ? " is-hot" : ""}`}
                  tabIndex={0}
                  {...hover(m.key)}
                  onFocus={() => setHot(m.key)}
                  onBlur={() => setHot(null)}
                >
                  <p className="offer-when">
                    <span className="offer-tag">{STEP[m.key].tag}</span>
                    {d ? (
                      <time className="lime" dateTime={iso(d)} aria-label={fmtLong(d)}>
                        {wd(d)}, {mon(d)} <NumberFlow value={d.getDate()} />
                      </time>
                    ) : (
                      <span className="offer-soon">{STEP[m.key].before}</span>
                    )}
                  </p>
                  <h3>{m.title}</h3>
                  <p className="offer-body">{m.body}</p>
                  {m.key !== "fixes" && (
                    <p className="offer-gap">
                      <span className="offer-ticks" aria-hidden="true">
                        {m.key === "live"
                          ? Array.from({ length: 14 }, (_, i) => <i key={i} className="is-fix" />)
                          : WEEKDAYS.map((w, i) => <i key={w} className={i > 4 ? "is-off" : undefined} />)}
                      </span>
                      {m.key === "live" ? "Then 14 days of fixes." : "5 working days. The weekend is skipped."}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
        <p className="offer-plain">These dates are a plan. We confirm them on the call.</p>

        <div className="offer-deal">
          <div className="offer-in">
            <h3>What you get</h3>
            <dl>
              {INCLUDED.map(([t, d]) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="offer-ask">
            <h3>What I need from you</h3>
            <ul>
              {OFFER.needs.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <p className="offer-price">{OFFER.price}</p>
            <a className="btn" href={bookingHref} target="_blank" rel="noopener">
              Book a free 30-minute call
            </a>
            <p className="offer-cap">
              {OFFER.perMonth} MCP Apps a month. Next opening: {opening}.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
