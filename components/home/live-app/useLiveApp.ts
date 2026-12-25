"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Kind } from "@/lib/home/demo-data";
import { createHost, type Host } from "./host";

/** One real message between the page (host), the app (iframe) and the MCP server. */
export type AppEvent = {
  id: number;
  at: number;
  dir: "to-server" | "from-server" | "to-app" | "from-app";
  /** The JSON-RPC method. A reply carries the method it answers. */
  method: string;
  tool?: string;
  /** Measured round trip, on "from-server" events. */
  ms?: number;
  ok: boolean;
  /**
   * Plain English for the chat, or "" for protocol-only messages:
   * - from-server: "Found 5 quiet deals", "Opened Marrowby Freight", "Approved the follow-up to …"
   * - from-app, method "ui/message": what the app says in the visitor's name, "I approved the follow-up to …"
   */
  summary: string;
  /** The whole JSON-RPC message. */
  payload?: unknown;
};

export type LiveAppProps = {
  product: string;
  kind: Kind;
  /**
   * While true, calls carry `x-demo-session: expired` and the server really answers 401.
   * Turning it on asks the server again at once, so the Reconnect dialog appears without another tap.
   */
  expired: boolean;
  onEvent?: (e: AppEvent) => void;
  /** The visitor pressed Reconnect. Set `expired` back to false here. */
  onReconnect?: () => void;
  /**
   * The Reconnect dialog has opened. It sits in the middle of the part of the app that is on screen.
   * Scroll this element into view if needed. Without this prop the app scrolls to it by itself.
   */
  onBlocked?: (dialog: HTMLElement) => void;
  onHeight?: (px: number) => void;
};

const RENAME_DELAY = 250;

/** True once an app has run on this page: the next one starts empty and lets its rows come in. */
let ranBefore = false;

/** Run once the page has loaded and the browser has a quiet moment. */
function whenIdle(run: () => void) {
  let idle = 0;
  let timer = 0;
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    run();
  };
  const ask = () => {
    if (window.requestIdleCallback) idle = window.requestIdleCallback(go, { timeout: 600 });
    else timer = window.setTimeout(go, 60);
  };
  // A slow image elsewhere should not hold the app back for long.
  const late = window.setTimeout(ask, 2500);
  if (document.readyState === "complete") ask();
  else window.addEventListener("load", ask, { once: true });
  return () => {
    done = true;
    window.clearTimeout(late);
    window.clearTimeout(timer);
    if (idle) window.cancelIdleCallback(idle);
    window.removeEventListener("load", ask);
  };
}

export function useLiveApp(props: LiveAppProps) {
  const { product, kind, expired } = props;
  const mount = useRef<HTMLDivElement>(null);
  const host = useRef<Host | null>(null);
  const latest = useRef(props);
  /** Reconnect was pressed: stop sending the expired header even if the parent is slow to agree. */
  const signedIn = useRef(false);
  const lastKind = useRef(kind);
  /** Where the visitor was when the dialog opened. */
  const before = useRef<Element | null>(null);

  const [live, setLive] = useState(false);
  const [signIn, setSignIn] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [again] = useState(() => ranBefore);
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    const box = mount.current;
    if (!box) return;
    const cancel = whenIdle(() => {
      const h = createHost({
        mount: box,
        title: "Live MCP App",
        expired: () => latest.current.expired && !signedIn.current,
        onEvent: (e) => latest.current.onEvent?.(e),
        painted: !again,
        onSignIn: () => {
          before.current ??= document.activeElement;
          setSignIn(true);
        },
        onResume: () => {
          setSignIn(false);
          const el = before.current;
          before.current = null;
          // Give the focus back, once the frame is no longer inert.
          if (el instanceof HTMLElement && el !== document.body)
            window.setTimeout(() => {
              if (document.activeElement === document.body) el.focus({ preventScroll: true });
            }, 0);
        },
        onStuck: setStuck,
        onLive: () => {
          ranBefore = true;
          setLive(true);
        },
        onHeight: (px) => {
          setHeight(px);
          latest.current.onHeight?.(px);
        },
      });
      host.current = h;
      h.show(latest.current.kind, latest.current.product);
    });
    return () => {
      cancel();
      host.current?.destroy();
      host.current = null;
      setLive(false);
      setSignIn(false);
      setStuck(false);
      before.current = null;
    };
  }, [again]);

  // A new kind goes through at once. A new name shows at once and is sent when typing stops.
  useEffect(() => {
    if (lastKind.current !== kind) {
      lastKind.current = kind;
      host.current?.show(kind, product);
      return;
    }
    host.current?.preview(kind, product);
    const t = window.setTimeout(() => host.current?.show(kind, product), RENAME_DELAY);
    return () => window.clearTimeout(t);
  }, [kind, product]);

  useEffect(() => {
    if (expired) {
      signedIn.current = false;
      void host.current?.recheck();
    } else {
      host.current?.resume();
    }
  }, [expired]);

  const reconnect = useCallback(() => {
    signedIn.current = true;
    latest.current.onReconnect?.();
    host.current?.resume();
  }, []);
  const retry = useCallback(() => {
    setStuck(false);
    host.current?.retry();
  }, []);

  return { mount, live, signIn, stuck, again, height, reconnect, retry };
}
