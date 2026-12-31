import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Browsers keep the files in public/home for an hour. A tag made from each file's content
// gives a changed file a new address, so a release never mixes new HTML with old styles.
export function versioned(path: string) {
  const file = readFileSync(join(process.cwd(), "public", path));
  return `${path}?v=${createHash("sha256").update(file).digest("hex").slice(0, 8)}`;
}
