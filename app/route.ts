// The homepage is a hand-written HTML page (content/home.html, assets in public/home),
// so it loads without the React runtime. The rest of the site uses app/layout.tsx.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { homeJsonLd } from "@/lib/structured-data";

export const dynamic = "force-static";

// Browsers keep the files in public/home for an hour. A tag made from each file's content
// gives a changed file a new address, so a release never mixes new HTML with old styles.
function versioned(path: string) {
  const file = readFileSync(join(process.cwd(), "public", path));
  return `${path}?v=${createHash("sha256").update(file).digest("hex").slice(0, 8)}`;
}

export function GET() {
  const html = readFileSync(join(process.cwd(), "content/home.html"), "utf8")
    .replace(/(?<=(?:href|src)=")\/home\/(?:m1|shared)\/[^"]+/g, versioned)
    .replace("__JSON_LD__", () => JSON.stringify(homeJsonLd()).replace(/</g, "\\u003c"));
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
