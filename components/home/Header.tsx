"use client";
// Plain navigation. No brand here: the page itself is the introduction.
import { useHome } from "./store";
import "./Header.css";

const LINKS = [
  { label: "The app", href: "#app" },
  { label: "Results", href: "#results" },
  { label: "Offer", href: "#offer" },
];

export function Header() {
  const { bookingHref } = useHome();
  return (
    <header className="hdr">
      <div className="wrap hdr-in">
        <nav className="hdr-nav" aria-label="Sections">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <a className="btn ghost hdr-book" href={bookingHref} target="_blank" rel="noopener">
          Book a free call
        </a>
      </div>
    </header>
  );
}
