"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import "./live-app.css";
import { DEMO, totalParts, type Kind } from "@/lib/home/demo-data";
import { useLiveApp, type LiveAppProps } from "./useLiveApp";

export type { AppEvent, LiveAppProps } from "./useLiveApp";

// Room the page's fixed header and booking bar may take.
const ABOVE = 76;
const BELOW = 84;

export function LiveApp(props: LiveAppProps) {
  const { mount, live, signIn, stuck, again, height, reconnect, retry } = useLiveApp(props);
  const box = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const onBlocked = useRef(props.onBlocked);
  useEffect(() => {
    onBlocked.current = props.onBlocked;
  });

  // Put the dialog in the middle of the part of the app the visitor can see.
  useLayoutEffect(() => {
    const d = dialog.current;
    if (!signIn || !d || !box.current) return;
    const b = box.current.getBoundingClientRect();
    const top = Math.max(b.top, ABOVE);
    const bottom = Math.min(b.bottom, window.innerHeight - BELOW);
    const middle = (top + bottom - d.offsetHeight) / 2 - b.top;
    d.style.top = `${Math.round(Math.max(16, Math.min(b.height - d.offsetHeight - 16, middle)))}px`;

    if (!document.activeElement?.matches("input, textarea, select"))
      d.querySelector("button")?.focus({ preventScroll: true });

    if (onBlocked.current) return onBlocked.current(d);
    const at = d.getBoundingClientRect();
    if (at.top < ABOVE || at.bottom > window.innerHeight - BELOW) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      d.scrollIntoView({ block: "center", behavior: calm ? "instant" : "smooth" });
    }
  }, [signIn]);

  return (
    <div className="la" ref={box} data-live={live || undefined} style={height ? { height } : undefined}>
      <div className="la-mount" ref={mount} inert={signIn || !live} />
      <Still product={props.product} kind={props.kind} hidden={live} empty={again} />
      {signIn ? (
        <div className="la-over">
          <div className="la-box" ref={dialog} role="dialog" aria-labelledby="la-expired-title">
            <p id="la-expired-title">Your sign-in expired.</p>
            <p>Reconnect and you&apos;ll carry on from the same place.</p>
            <button type="button" onClick={reconnect}>
              Reconnect
            </button>
          </div>
        </div>
      ) : stuck && !live ? (
        <div className="la-over">
          <div className="la-box is-mid" role="alert">
            <p>The live app didn&apos;t load.</p>
            <p>Your browser or network may be blocking it. The rest of the page works without it.</p>
            <button type="button" onClick={retry}>
              Try again
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** The app's first screen as plain HTML: shown before it loads, and without JavaScript. */
function Still({ product, kind, hidden, empty }: { product: string; kind: Kind; hidden: boolean; empty: boolean }) {
  const d = DEMO[kind];
  const n = d.records.length;
  const hot = d.records.filter((r) => r.hot).length;
  const first = d.records[0];
  const [figure, rest] = totalParts(kind);
  return (
    <div className="la-still" data-empty={empty || undefined} aria-hidden={hidden || undefined}>
      <div className="la-bar">
        <span className="la-mark" aria-hidden="true">
          {[...product.trim()][0]?.toUpperCase()}
        </span>
        <span className="la-name">{product}</span>
        <span className="la-note">Sample data</span>
      </div>
      <div className="la-body">
        <div className="la-list">
          <div className="la-head">
            <p className="la-title">{d.heading}</p>
            <span className="la-sort" aria-hidden="true">
              {d.sorts[0].label}
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M4 7h16M7 12h10M10 17h4" />
              </svg>
            </span>
            <p className="la-sum">
              {n} {d.noun.many}, <b>{figure}</b>
              {rest}
            </p>
          </div>
          <div className="la-tabs" aria-hidden="true">
            <span className="on"><span>All<b>{n}</b></span></span>
            <span><span>{d.hotLabel}<b>{hot}</b></span></span>
            <span><span>Done<b>0</b></span></span>
          </div>
          <ul className="la-rows">
            {d.records.map((r) => (
              <li key={r.id}>
                <div>
                  <p className="la-a"><span>{r.title}</span> <span>{r.main}</span></p>
                  <p className="la-b"><span>{r.sub}</span> <span>{r.side}</span></p>
                </div>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </li>
            ))}
          </ul>
        </div>
        <div className="la-pane">
          <p className="la-h2">{first.title}</p>
          <p className="la-who">{first.who}</p>
          <dl className="la-fields">
            {first.fields.map((f) => (
              <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
            ))}
          </dl>
          <ul className="la-hist">
            {first.history.map((h) => (
              <li key={h.what}><span>{h.when}</span> <span>{h.what}</span></li>
            ))}
          </ul>
          <span className="la-main" aria-hidden="true">{d.action.label}</span>
        </div>
      </div>
    </div>
  );
}
