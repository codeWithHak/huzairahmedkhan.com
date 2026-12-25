"use client";
// What the visitor has told the page, shared by every section.
// Nothing here is sent anywhere until they open the booking page themselves.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { LazyMotion, domAnimation } from "framer-motion";
import { BOOKING_URL, WHATSAPP_HELLO, WHATSAPP_NUMBER } from "@/lib/home/content";
import { DEFAULT_PRODUCT, KINDS, type Kind } from "@/lib/home/demo-data";
import { fmtLong, plan, startOptions } from "@/lib/home/dates";

export const MAX_NAME = 24;
export const MAX_ASK = 140;
const cleanAsk = (s: string) => cut(s.replace(/\s+/g, " ").replace(/^ /, ""), MAX_ASK);
const MAX_NOTES = 1000;
/** Cuts to a length without leaving half of a two-part character, which would break the booking link. */
const cut = (s: string, max: number) => s.slice(0, max).replace(/[\uD800-\uDBFF]$/, "");
export const cleanName = (s: string) => cut(s.replace(/[^\p{L}\p{M}\p{N} .&'+-]/gu, ""), MAX_NAME);

type Saved = { name: string; kind: Kind; start: string | null; tried: string[]; ask?: string; link?: string };

type Home = {
  /** Raw typed text, may be empty. */
  name: string;
  /** What to print: the typed name, or "Your product". */
  product: string;
  named: boolean;
  setName: (s: string) => void;
  /** The name a shared link opened the page with, until they change it. */
  linkedName: string | null;
  kind: Kind;
  setKind: (k: Kind) => void;
  /** Optional: the first thing their users should be able to ask. At most MAX_ASK characters. */
  ask: string;
  setAsk: (s: string) => void;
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
  whatsappHref: string;
  /** Path and query that open this page about their product. */
  sharePath: string;
};

const Ctx = createContext<Home | null>(null);
const KEY = "hz-brief-v1";

export function HomeProvider({ children }: { children: React.ReactNode }) {
  const [name, setNameRaw] = useState("");
  const [kind, setKind] = useState<Kind>("crm");
  const [ask, setAskRaw] = useState("");
  const [tried, setTried] = useState<string[]>([]);
  const [options, setOptions] = useState<Date[]>([]);
  const [start, setStartRaw] = useState<Date | null>(null);
  const [startPicked, setPicked] = useState(false);
  const [ready, setReady] = useState(false);
  const [linked, setLinked] = useState("");

  // The visitor's clock, saved brief and shared link exist only in the browser, so they load after
  // the first render. That one extra render is the point here.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const opts = startOptions();
    let picked: Date | null = null;
    let seenLink = "";
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Saved | null;
      if (s) {
        seenLink = s.link ?? "";
        setNameRaw(cleanName(s.name ?? ""));
        if (KINDS.some((k) => k.id === s.kind)) setKind(s.kind);
        if (typeof s.ask === "string") setAskRaw(cleanAsk(s.ask));
        if (Array.isArray(s.tried)) setTried(s.tried.slice(0, 8).map(String));
        picked = opts.find((o) => o.toDateString() === s.start) ?? null;
      }
    } catch {}
    // A shared link such as /?for=Acme&type=helpdesk opens the page about that product.
    // After that their own edits win, also on a reload.
    const link = new URLSearchParams(window.location.search === seenLink ? "" : window.location.search);
    const from = cleanName(link.get("for") ?? "").trim();
    if (from) {
      setNameRaw(from);
      setLinked(from);
    }
    const type = KINDS.find((k) => k.id === link.get("type"));
    if (type) setKind(type.id);
    // What they typed before this script had loaded.
    const early = document.querySelector<HTMLInputElement>("#hero-name")?.value;
    if (early) setNameRaw(cleanName(early));
    setOptions(opts);
    setStartRaw(picked ?? opts[0]);
    setPicked(!!picked);
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!ready) return;
    try {
      const s: Saved = { name, kind, ask, tried, start: startPicked && start ? start.toDateString() : null, link: window.location.search };
      sessionStorage.setItem(KEY, JSON.stringify(s));
    } catch {}
  }, [ready, name, kind, ask, tried, start, startPicked]);

  const setName = useCallback((s: string) => setNameRaw(cleanName(s)), []);
  const setAsk = useCallback((s: string) => setAskRaw(cleanAsk(s)), []);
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
      ...(ask.trim() ? [`First question: ${ask.trim()}`] : []),
      ...(tried.length ? [`Tried on the page: ${tried.join(", ")}`] : []),
      ...(start && startPicked
        ? [`Preferred start: ${fmtLong(start)}. MCP server live by ${fmtLong(plan(start).live)}`]
        : []),
    ];
    const said = !!ask.trim();
    const notes = cut(brief.join("\n"), MAX_NOTES);
    const params = new URLSearchParams({ notes });
    // Send the brief only when it says something about them.
    const bookingHref =
      named || said || tried.length || startPicked ? `${BOOKING_URL}?${params}` : BOOKING_URL;
    const hello = named || said || startPicked ? `${WHATSAPP_HELLO}\n\n${notes}` : WHATSAPP_HELLO;
    const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(hello)}`;
    const sharePath = `/?${new URLSearchParams({ for: product, type: kind })}`;
    const linkedName = linked && linked === product ? linked : null;
    return { name, product, named, setName, linkedName, kind, setKind, ask, setAsk, tried, addTried, start, startPicked, setStart, options, brief, bookingHref, whatsappHref, sharePath };
  }, [name, linked, kind, ask, tried, start, startPicked, options, setName, setAsk, addTried, setStart]);

  return (
    <Ctx.Provider value={value}>
      <LazyMotion features={domAnimation} strict>
        {children}
      </LazyMotion>
    </Ctx.Provider>
  );
}

export function useHome() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useHome must be used inside HomeProvider");
  return c;
}
