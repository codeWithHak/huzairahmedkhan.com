// PostHog click tracking (public/home/shared/track.js). The token is the public "project token"
// from PostHog, set as POSTHOG_TOKEN in Vercel for Production only. Without it nothing loads,
// so local and preview visits are never counted.
import { versioned } from "./versioned";

const token = process.env.POSTHOG_TOKEN?.trim() ?? "";

/** The script's address and token, or null when tracking is off. */
export const tracking = /^phc_\w+$/.test(token)
  ? { src: versioned("/home/shared/track.js"), token }
  : null;

/** The same script as an HTML tag, for the hand-written pages. */
export const trackingTag = tracking
  ? `<script defer src="${tracking.src}" data-token="${tracking.token}"></script>\n`
  : "";
