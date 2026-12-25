import type { AppEvent } from "./bridge";

const DIR: Record<AppEvent["dir"], string> = {
  "to-server": "→ server",
  "from-server": "← server",
  "to-app": "→ app",
  "from-app": "← app",
};
const ROWS = 6;

/** The real protocol messages, newest last. Fixed height, so opening a record never moves the page. */
export function MessageLog({ events, total }: { events: AppEvent[]; total: number }) {
  const rows = events.slice(-ROWS);
  return (
    <div className="hero-log-in">
      <p className="hero-log-cap">
        {total === 0
          ? "Messages between the chat, the MCP server and the app show up here."
          : `The last ${rows.length} of ${total} messages between the chat, the MCP server and the app.`}
      </p>
      <ol className="hero-log-rows">
        {rows.map((e) => (
          <li key={e.id} className={e.ok ? undefined : "is-bad"}>
            <span className="hero-log-dir">{DIR[e.dir]}</span>
            <span className="hero-log-m">
              {e.method}
              {e.tool ? <b> {e.tool}</b> : null}
            </span>
            <span className="hero-log-ms">{e.ms != null ? `${Math.round(e.ms)} ms` : e.ok ? "" : "failed"}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
