"use client";
import { useEffect, useState } from "react";

/** Counts real milliseconds while a call is open, then shows the measured figure. */
export function Elapsed({ start, ms }: { start: number | null; ms: number | null }) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (start == null || ms != null) return;
    let raf = 0;
    const tick = () => {
      setNow(performance.now() - start);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, ms]);
  if (ms == null && start == null) return null;
  return <>{Math.max(0, Math.round(ms ?? now))} ms</>;
}
