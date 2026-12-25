"use client";
// What the visitor has told the page, shared by every section.
// Nothing here is sent anywhere until they open the booking page themselves.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { BOOKING_URL } from "@/lib/home/content";
import { DEFAULT_PRODUCT, KINDS, type Kind } from "@/lib/home/demo-data";
import { fmtLong, plan, startOptions } from "@/lib/home/dates";

export const MAX_NAME = 24;
export const cleanName = (s: string) => s.replace(/[^\p{L}\p{N} .&'+-]/gu, "").slice(0, MAX_NAME);

type Saved = { name: string; kind: Kind; start: string | null; tried: string[] };

type Home = {
  /** Raw typed text, may be empty. */
  name: string;
  /** What to print: the typed name, or "Your product". */
  product: string;
  named: boolean;
  setName: (s: string) => void;
  kind: Kind;
  setKind: (k: Kind) => void;
  /** Things the visitor did in the live app, in plain words, newest last, no repeats. */
  tried: string[];
  addTried: (s: string) => void;
  /** The chosen start day. Null until the page has mounted, because dates depend on the visitor's clock. */
  start: Date | null;
  /** True once the visitor picked a day themselves. */
  startPicked: boolean;
  setStart: (d: Date) => void;
  options: Date[];
  /** The brief as plain sentences. */
  brief: string[];
  bookingHref: string;
};

const Ctx = createContext<Home | null>(null);
const KEY = "hz-brief-v1";

export function HomeProvider({ children }: { children: React.ReactNode }) {
  const [name, setNameRaw] = useState("");
  const [kind, setKind] = useState<Kind>("crm");
  const [tried, setTried] = useState<string[]>([]);
  const [options, setOptions] = useState<Date[]>([]);
  const [start, setStartRaw] = useState<Date | null>(null);
  const [startPicked, setPicked] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const opts = startOptions();
    let picked: Date | null = null;
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Saved | null;
      if (s) {
        setNameRaw(cleanName(s.name ?? ""));
        if (KINDS.some((k) => k.id === s.kind)) setKind(s.kind);
        if (Array.isArray(s.tried)) setTried(s.tried.slice(0, 8).map(String));
        picked = opts.find((o) => o.toDateString() === s.start) ?? null;
      }
    } catch {}
    setOptions(opts);
    setStartRaw(picked ?? opts[0]);
    setPicked(!!picked);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      const s: Saved = { name, kind, tried, start: startPicked && start ? start.toDateString() : null };
      sessionStorage.setItem(KEY, JSON.stringify(s));
    } catch {}
  }, [ready, name, kind, tried, start, startPicked]);

  const setName = useCallback((s: string) => setNameRaw(cleanName(s)), []);
  const setStart = useCallback((d: Date) => {
    setStartRaw(d);
    setPicked(true);
  }, []);
  const addTried = useCallback(
    (s: string) => setTried((t) => (t.includes(s) ? t : [...t, s].slice(-8))),
    [],
  );

  const value = useMemo<Home>(() => {
    const named = name.trim().length > 0;
    const product = named ? name.trim() : DEFAULT_PRODUCT;
    const label = KINDS.find((k) => k.id === kind)!.label;
    const brief = [
      named ? `Product: ${product} (${label})` : `Product type: ${label}`,
      ...(tried.length ? [`Tried on the page: ${tried.join(", ")}`] : []),
      ...(start && startPicked
        ? [`Preferred start: ${fmtLong(start)}, live by ${fmtLong(plan(start).live)}`]
        : []),
    ];
    const params = new URLSearchParams({ notes: brief.join("\n") });
    // Send the brief only when it says something about them.
    const bookingHref =
      named || tried.length || startPicked ? `${BOOKING_URL}?${params}` : BOOKING_URL;
    return { name, product, named, setName, kind, setKind, tried, addTried, start, startPicked, setStart, options, brief, bookingHref };
  }, [name, kind, tried, start, startPicked, options, setName, addTried, setStart]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useHome() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useHome must be used inside HomeProvider");
  return c;
}
