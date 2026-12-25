"use client";
import { useEffect, useRef } from "react";
import "./live-app.css";
import { DEMO, totalLine, type Kind } from "@/lib/home/demo-data";
import { useLiveApp, type LiveAppProps } from "./useLiveApp";

export type { AppEvent, LiveAppProps } from "./useLiveApp";

export function LiveApp(props: LiveAppProps) {
  const { mount, live, signIn, takeFocus, height, reconnect } = useLiveApp(props);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (signIn && takeFocus) button.current?.focus({ preventScroll: true });
  }, [signIn, takeFocus]);

  return (
    <div className="la" data-live={live || undefined} style={height ? { height } : undefined}>
      <div className="la-mount" ref={mount} inert={signIn || !live} />
      <Still product={props.product} kind={props.kind} hidden={live} />
      {signIn && (
        <div className="la-expired" role="dialog" aria-labelledby="la-expired-title">
          <div>
            <p id="la-expired-title">Your sign-in expired.</p>
            <p>Reconnect and you&apos;ll carry on from the same place.</p>
            <button type="button" ref={button} onClick={reconnect}>
              Reconnect
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** The app's first screen as plain HTML: shown before it loads, and without JavaScript. */
function Still({ product, kind, hidden }: { product: string; kind: Kind; hidden: boolean }) {
  const d = DEMO[kind];
  const n = d.records.length;
  const hot = d.records.filter((r) => r.hot).length;
  const first = d.records[0];
  return (
    <div className="la-still" aria-hidden={hidden || undefined}>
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
            <div>
              <p className="la-title">{d.heading}</p>
              <p className="la-sum">
                {n} {d.noun.many}, {totalLine(kind)}
              </p>
            </div>
            <span className="la-sort" aria-hidden="true">
              {d.sorts[0].label}
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M4 7h16M7 12h10M10 17h4" />
              </svg>
            </span>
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

export default LiveApp;
