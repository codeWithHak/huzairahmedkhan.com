import { LINKS } from "@/lib/home/content";
import "./Footer.css";

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <p className="foot-who">© 2026 Huzair Ahmed Khan, Lahore</p>
        <nav className="foot-nav" aria-label="More about Huzair">
          <a href="/hire">About and projects</a>
          {LINKS.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener">
              {l.label}
            </a>
          ))}
        </nav>
        <p className="foot-legal">
          Not affiliated with or endorsed by Anthropic or OpenAI. Claude and ChatGPT are their trademarks.
        </p>
      </div>
    </footer>
  );
}
