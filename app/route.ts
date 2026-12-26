// The homepage is a hand-written HTML page (content/home.html, assets in public/home),
// so it loads without the React runtime. The rest of the site uses app/layout.tsx.
import { staticPage } from "@/lib/static-page";
import { homeJsonLd } from "@/lib/structured-data";

export const dynamic = "force-static";

export function GET() {
  return staticPage("home.html", homeJsonLd());
}
