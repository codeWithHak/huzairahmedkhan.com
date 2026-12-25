// The homepage is a hand-written HTML page (content/home.html, assets in public/home),
// so it loads without the React runtime. The rest of the site uses app/layout.tsx.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { homeJsonLd } from "@/lib/structured-data";

export const dynamic = "force-static";

export function GET() {
  const html = readFileSync(join(process.cwd(), "content/home.html"), "utf8").replace(
    "__JSON_LD__",
    () => JSON.stringify(homeJsonLd()).replace(/</g, "\\u003c")
  );
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
