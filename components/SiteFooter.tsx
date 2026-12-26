// The site footer for the React pages. The homepage, Pricing, the guides and the case study
// get the same HTML from lib/static-page.ts, so a change in content/footer.html shows everywhere.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Space_Grotesk } from "next/font/google";
import "../public/home/shared/footer.css";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], preload: false });

export default function SiteFooter() {
  const html = readFileSync(join(process.cwd(), "content/footer.html"), "utf8");
  const inner = html.slice(html.indexOf(">") + 1, html.lastIndexOf("</footer>"));
  return (
    <footer
      className="fc"
      style={{ fontFamily: spaceGrotesk.style.fontFamily }}
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}
