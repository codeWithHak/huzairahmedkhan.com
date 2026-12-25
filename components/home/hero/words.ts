// A reply arrives in uneven bursts of words, with a breath after each sentence.
// The pattern is fixed, so the server and the browser agree on it.
export function bursts(text: string, base: number): { w: string; d: number }[] {
  const words = text.split(/\s+/).filter(Boolean);
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const out: { w: string; d: number }[] = [];
  let t = base;
  let left = 0;
  for (const w of words) {
    if (left <= 0) {
      left = 2 + Math.floor(rnd() * 5);
      t += 0.05 + rnd() * 0.09;
    }
    out.push({ w, d: Math.round(t * 1000) / 1000 });
    t += 0.018;
    left -= 1;
    if (/[.!?:]$/.test(w)) {
      t += 0.2;
      left = 0;
    }
  }
  return out;
}
