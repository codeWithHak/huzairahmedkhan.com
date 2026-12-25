"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  before: string;
  beforeMinutes: number;
  after: string;
  afterMinutes: number;
  what: string;
  size: "big" | "small";
  /** Minutes in the long and short notches on the bar. */
  notches: [number, number];
};

/* Two bars on one scale. As their first edge enters the screen both start together
   and grow at the same speed, so the short one is done almost at once. Until then, and
   without JavaScript or with reduced motion, they are simply drawn in full. */
export function ProofBars({ before, beforeMinutes, after, afterMinutes, what, size, notches }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  const share = afterMinutes / beforeMinutes;
  const [major, minor] = notches.map((m) => `${(m / beforeMinutes) * 100}%`);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already seen: leave it alone
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setRun(true);
      seen.disconnect();
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  return (
    <div className={`proof-pair proof-pair-${size}`}>
      <h3>{what}</h3>
      <div
        ref={ref}
        className="proof-bars"
        data-run={run || undefined}
        style={{ "--share": share, "--major": major, "--minor": minor } as React.CSSProperties}
      >
        <p className="proof-before">
          <span className="proof-bar" aria-hidden="true" />
          <span className="proof-before-label">
            <span className="vh">Before: </span>
            {before}
          </span>
        </p>
        <p className="proof-now">
          <span className="proof-bar" aria-hidden="true" />
          <span className="proof-now-label">
            <span className="vh">Now: </span>
            {after}
          </span>
        </p>
      </div>
    </div>
  );
}
