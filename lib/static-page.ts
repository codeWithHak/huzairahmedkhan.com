// For pages that are hand-written HTML in content/, with their files in public/home.
// They load without the React runtime.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { trackingTag } from "./tracking";
import { versioned } from "./versioned";

/** Reads content/<file> and fills in the footer and its __NAME__ placeholders. */
export function staticPage(file: string, jsonLd: object, values: Record<string, string> = {}) {
  const read = (name: string) => readFileSync(join(process.cwd(), "content", name), "utf8");
  // Every page has the same footer.
  let html = read(file).replace("__FOOTER__", () => read("footer.html")).replace(
    /(?<=(?:href|src)=")\/home\/(?:m1|shared|guides)\/[^"]+/g,
    versioned,
  );
  for (const [name, value] of Object.entries(values)) {
    const safe = value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
    html = html.replaceAll(`__${name}__`, () => safe);
  }
  html = html.replace("__JSON_LD__", () => JSON.stringify(jsonLd).replace(/</g, "\\u003c"));
  html = html.replace("</body>", () => `${trackingTag}</body>`);
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
