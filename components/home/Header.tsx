"use client";
// Plain navigation. No brand here: the page itself is the introduction.
import { useEffect, useState } from "react";
import { useHome } from "./store";
import "./Header.css";

const LINKS = [
  { label: "The app", href: "#app" },
  { label: "Results", href: "#results" },
  { label: "Offer", href: "#offer" },
];

export function Header() {
  const { bookingHref } = useHome();
  // One lime booking button on screen at a time: this one takes over when the page's own ones are out of view.
  const [alone, setAlone] = useState(false);
  useEffect(() => {
    const own = document.querySelectorAll(".hero-book .btn, .offer-ask .btn, .close-go .brief-book");
    const seen = new Set<Element>();
    const o = new IntersectionObserver(
      (es) => {
        es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
        setAlone(seen.size === 0);
      },
      { rootMargin: "-64px 0px 0px 0px" },
    );
    own.forEach((e) => o.observe(e));
    return () => o.disconnect();
  }, []);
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
        <a className={`btn ghost hdr-book${alone ? " is-lime" : ""}`} href={bookingHref} target="_blank" rel="noopener">
          Book a free call
        </a>
      </div>
    </header>
  );
}
