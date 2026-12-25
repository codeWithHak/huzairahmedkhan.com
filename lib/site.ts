// Single source of truth for the public site address.
// Every canonical URL, sitemap entry, Open Graph URL and JSON-LD id is built from this,
// so search engines and AI crawlers always see one domain.
export const SITE_URL = "https://www.huzair.si";
export const SITE_HOST = "www.huzair.si";

export function absoluteUrl(path = "/"): string {
  return new URL(path, SITE_URL).toString();
}

// The Cal.com page behind every "Book a call" link outside content/home.html.
export const BOOKING_URL = "https://cal.com/huzair/mcp-intro-call";
