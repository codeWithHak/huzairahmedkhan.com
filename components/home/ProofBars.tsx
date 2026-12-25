"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/* Marks its children as "armed" while they wait below the screen, then "run" once a
   good part is in view. The CSS draws things in on "run". Without JavaScript, with
   reduced motion, or when already on screen at load, nothing is set and all is static. */
export function ProofSeen({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"armed" | "run">();

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    // Only the browser knows if this block is still below the fold.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState("armed");
    let done: ReturnType<typeof setTimeout>;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState("run");
        seen.disconnect();
        done = setTimeout(() => setState(undefined), 1600); // back to the plain, static drawing
      },
      { threshold: 0.3 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      clearTimeout(done);
    };
  }, []);

  return (
    <div ref={ref} className={className} data-state={state}>
      {children}
    </div>
  );
}

type Props = {
  before: string;
  beforeMinutes: number;
  after: string;
  afterMinutes: number;
  what: string;
};

/* One result: the old time as a full-width bar, the new time under it on the same scale. */
export function ProofBars({ before, beforeMinutes, after, afterMinutes, what }: Props) {
  return (
    <ProofSeen className="proof-pair">
      <h4>{what}</h4>
      <p className="proof-before">
        <span className="proof-bar" aria-hidden="true" />
        <span className="proof-before-label">
          <span className="vh">Before: </span>
          {before}
        </span>
      </p>
      <p className="proof-now" style={{ "--share": afterMinutes / beforeMinutes } as React.CSSProperties}>
        <span className="proof-bar" aria-hidden="true" />
        <span className="proof-now-label">
          <span className="vh">Now: </span>
          {after}
        </span>
      </p>
    </ProofSeen>
  );
}
