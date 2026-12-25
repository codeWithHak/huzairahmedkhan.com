import { BOOKING_URL, LINKS, PAGES } from "@/lib/home/content";
import "./Footer.css";

// Rendered on the server, so on the live site this is the year of the last build.
const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div className="foot-who">
          <p className="foot-name">Huzair Ahmed Khan</p>
          <p>I build MCP servers and MCP Apps, from Lahore.</p>
          <a className="foot-book" href={BOOKING_URL} target="_blank" rel="noopener">
            Book a free 30-minute call
          </a>
        </div>
        <nav className="foot-nav" aria-label="More about the work">
          <p>The work</p>
          <ul>
            {PAGES.map((p) => (
              <li key={p.href}>
                <a href={p.href}>{p.label}</a>
              </li>
            ))}
            <li>
              <a href="/hire">About and projects</a>
            </li>
          </ul>
        </nav>
        <nav className="foot-nav" aria-label="Huzair elsewhere">
          <p>Elsewhere</p>
          <ul>
            {LINKS.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="foot-legal">
          <span>© {YEAR} Huzair Ahmed Khan</span>
          <span>Not affiliated with or endorsed by Anthropic or OpenAI. Claude and ChatGPT are their trademarks.</span>
        </p>
      </div>
    </footer>
  );
}
