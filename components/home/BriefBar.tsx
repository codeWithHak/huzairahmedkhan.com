"use client";
// The brief that follows the visitor. Phones and tablets: a bottom bar that opens a sheet.
// Wide screens (1080px and up): a small note, bottom right, only after they have given the page something,
// and only while that corner of the screen is empty.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronUp, X } from "lucide-react";
import { plan } from "@/lib/home/dates";
import { BriefActions, BriefFields, BriefLines } from "./brief/Brief";
import { useHome } from "./store";
import "./BriefBar.css";

const OFF_KEY = "hz-bar-off";
const WIDE = "(min-width: 1024px)"; // no sheet from here up
const NOTE = "(min-width: 1080px)"; // the corner note exists from here up
const short = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

const noSubscribe = () => () => {};
function readOff() {
  try {
    return sessionStorage.getItem(OFF_KEY) === "1";
  } catch {
    return false;
  }
}

/** True once the hero has left the screen. False again near the live app, the page's own booking buttons, and while typing. */
function useShown() {
  const [past, setPast] = useState(false);
  const [atOwn, setAtOwn] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero") ?? document.querySelector<HTMLElement>(".hz .hero");
    const io = typeof IntersectionObserver !== "undefined";
    const obs: IntersectionObserver[] = [];
    let onScroll: (() => void) | null = null;

    if (hero && io) {
      const o = new IntersectionObserver(([e]) => setPast(!e.isIntersecting && e.boundingClientRect.top < 0));
      o.observe(hero);
      obs.push(o);
    } else {
      onScroll = () => setPast(window.scrollY > window.innerHeight * 1.2);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    // Step aside for the live app, and wherever the page already shows its own booking button.
    const own = [document.getElementById("app"), document.getElementById("book"), document.querySelector("#offer .offer-ask")].filter(
      (e): e is HTMLElement => !!e,
    );
    if (own.length && io) {
      const seen = new Set<Element>();
      const o = new IntersectionObserver(
        (es) => {
          es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
          setAtOwn(seen.size > 0);
        },
        { rootMargin: "0px 0px -72px 0px" },
      );
      own.forEach((e) => o.observe(e));
      obs.push(o);
    }

    const isField = (t: EventTarget | null) =>
      t instanceof HTMLElement &&
      !t.closest("dialog") &&
      (t.matches("textarea, select, [contenteditable='true']") ||
        (t instanceof HTMLInputElement && !["radio", "checkbox", "button", "submit", "range"].includes(t.type)));
    const focusIn = (e: FocusEvent) => isField(e.target) && setTyping(true);
    const focusOut = () => setTyping(false);
    document.addEventListener("focusin", focusIn);
    document.addEventListener("focusout", focusOut);
    // A keyboard opened from inside the live app's frame gives no focus event here, so watch the viewport too.
    const vv = window.visualViewport;
    const onVv = () => vv && setTyping((t) => (window.innerHeight - vv.height > 160 ? true : isField(document.activeElement) ? t : false));
    vv?.addEventListener("resize", onVv);

    return () => {
      obs.forEach((o) => o.disconnect());
      if (onScroll) window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", focusIn);
      document.removeEventListener("focusout", focusOut);
      vv?.removeEventListener("resize", onVv);
    };
  }, []);

  return past && !atOwn && !typing;
}

const SOLID = /^(img|picture|canvas|video|iframe|input|textarea|select|button|a|svg|path|rect|circle|line)$/i;
const hit = (a: DOMRect, b: DOMRect) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

/** Would a note in this box sit on top of something the visitor is reading? Text, pictures, controls and panels count. */
function covers(box: DOMRect, self: Element, pageBg: string) {
  const checked = new Set<Element>();
  for (let ix = 0; ix < 5; ix++) {
    for (let iy = 0; iy < 3; iy++) {
      const x = box.left + (box.width * ix) / 4;
      const y = box.top + (box.height * iy) / 2;
      for (const el of document.elementsFromPoint(x, Math.min(y, window.innerHeight - 1))) {
        if (self.contains(el) || checked.has(el)) continue;
        checked.add(el);
        if (SOLID.test(el.tagName)) return true;
        const bg = getComputedStyle(el).backgroundColor;
        if (bg !== pageBg && !/^rgba\(.*, 0\)$|transparent/.test(bg) && el !== document.documentElement && el !== document.body) return true;
        for (const n of el.childNodes) {
          if (n.nodeType !== 3 || !n.textContent?.trim()) continue;
          const r = document.createRange();
          r.selectNodeContents(n);
          for (const q of r.getClientRects()) if (hit(q, box)) return true;
        }
      }
    }
  }
  return false;
}

/** Wide screens only: true while the corner the note sits in is empty, checked once scrolling has settled. */
function useClearCorner(ref: React.RefObject<HTMLElement | null>, on: boolean) {
  const [clear, setClear] = useState(false);
  useEffect(() => {
    if (!on) return;
    const mq = window.matchMedia(NOTE);
    let idle = 0;
    let last = 0;
    const box = () => {
      const el = ref.current!;
      const w = el.offsetWidth + 16;
      const h = el.offsetHeight + 16;
      return new DOMRect(window.innerWidth - 12 - w, window.innerHeight - 12 - h, w, h);
    };
    const check = () => {
      if (!ref.current || !mq.matches) return setClear(false);
      const root = ref.current.closest(".hz") ?? document.body;
      setClear(!covers(box(), ref.current, getComputedStyle(root).backgroundColor));
    };
    const onScroll = () => {
      // While the page moves, only ever hide. Showing waits until it rests.
      const now = performance.now();
      if (now - last > 160) {
        last = now;
        if (ref.current && mq.matches && covers(box(), ref.current, getComputedStyle(ref.current.closest(".hz") ?? document.body).backgroundColor)) setClear(false);
      }
      window.clearTimeout(idle);
      idle = window.setTimeout(check, 220);
    };
    idle = window.setTimeout(check, 220);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      setClear(false);
      window.clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ref, on]);
  return clear;
}

/** True on the server and on phones; on wide screens, follows the media query. */
function useWide() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(NOTE);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(NOTE).matches,
    () => false,
  );
}

export function BriefBar() {
  const { named, product, tried, start, startPicked, bookingHref } = useHome();
  const base = useShown();
  const [hidden, setHidden] = useState(false);
  // Dismissed earlier in this session? Read after hydration, so the server and the first paint agree.
  const stored = useSyncExternalStore(noSubscribe, readOff, () => false);
  const off = hidden || stored;
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; t: number; dy: number } | null>(null);

  const engaged = named || startPicked || tried.length > 0;
  const wide = useWide();
  const clear = useClearCorner(bar, wide && base && engaged && !off);
  const shown = base && (!wide || clear);
  const live = start && startPicked ? short(plan(start).live) : null;

  const close = useCallback(() => {
    const d = dialog.current;
    if (!d?.open) return;
    const done = () => {
      d.classList.remove("is-closing");
      d.close();
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    d.classList.add("is-closing");
    window.setTimeout(done, 240);
  }, []);

  const openBrief = () => {
    if (window.matchMedia(WIDE).matches) {
      document.getElementById("book")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    dialog.current?.showModal();
    setOpen(true);
  };

  // Lock the page behind the open sheet.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
    };
  }, [open]);

  // The sheet is a phone thing. If the window grows past it, close it.
  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const on = () => mq.matches && dialog.current?.open && dialog.current.close();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const dismiss = () => {
    setHidden(true);
    try {
      sessionStorage.setItem(OFF_KEY, "1");
    } catch {}
  };

  // Swipe down on the handle to close. The sheet follows the finger.
  const dragStart = (e: React.PointerEvent) => {
    drag.current = { y: e.clientY, t: e.timeStamp, dy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    if (sheet.current) sheet.current.style.transition = "none";
  };
  const dragMove = (e: React.PointerEvent) => {
    if (!drag.current || !sheet.current) return;
    drag.current.dy = Math.max(0, e.clientY - drag.current.y);
    sheet.current.style.transform = `translateY(${drag.current.dy}px)`;
  };
  const dragEnd = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !sheet.current) return;
    const fast = d.dy / Math.max(1, e.timeStamp - d.t) > 0.5 && d.dy > 24;
    sheet.current.style.transition = "";
    sheet.current.style.transform = "";
    if (d.dy > 110 || fast) close();
  };

  return (
    <>
      <aside
        ref={bar}
        className={`bb${shown ? " is-shown" : ""}${engaged ? " is-engaged" : ""}${off ? " is-off" : ""}`}
        aria-label="Your brief"
        inert={!shown || undefined}
      >
        <button type="button" className="bb-brief" onClick={openBrief} aria-haspopup="dialog">
          <ChevronUp className="bb-chev" size={18} strokeWidth={2.4} aria-hidden="true" />
          <span className={`bb-text${named ? " has-name" : ""}`}>
            {named && <span className="bb-name">{product}</span>}
            {live ? (
              <span className="bb-line lime">
                <span>MCP server</span> <span>live by {live}</span>
              </span>
            ) : (
              <span className="bb-line">
                <span>Your brief</span> <span>for the call</span>
              </span>
            )}
            <span className="vh">. Open your brief</span>
          </span>
        </button>
        <a className="btn bb-book" href={bookingHref} target="_blank" rel="noopener">
          Book a free call
        </a>
        <button type="button" className="bb-x" onClick={dismiss} aria-label="Hide this for now">
          <X size={16} strokeWidth={2.2} aria-hidden="true" />
        </button>
      </aside>

      <dialog
        ref={dialog}
        className="bb-dialog"
        aria-labelledby="bb-title"
        onClose={() => setOpen(false)}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div className="bb-sheet" ref={sheet}>
          <div
            className="bb-handle"
            onPointerDown={dragStart}
            onPointerMove={dragMove}
            onPointerUp={dragEnd}
            onPointerCancel={dragEnd}
          >
            <h2 id="bb-title">Your brief for the call</h2>
            <button type="button" className="bb-close" onClick={close} onPointerDown={(e) => e.stopPropagation()} aria-label="Close">
              <X size={22} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
          <div className="bb-scroll">
            <BriefFields at="sheet" />
            <BriefLines at="sheet" />
            <p className="bb-promise">You leave the call with the first tools I&apos;d build, dates and a fixed price.</p>
            <BriefActions />
          </div>
        </div>
      </dialog>
    </>
  );
}
