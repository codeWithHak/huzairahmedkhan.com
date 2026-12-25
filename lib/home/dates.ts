import { OFFER } from "./content";

const DAY = 86_400_000;
const atNoon = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
export const addDays = (d: Date, n: number) => atNoon(new Date(atNoon(d).getTime() + n * DAY));
const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

export function addWorkingDays(from: Date, n: number): Date {
  let d = atNoon(from);
  while (n > 0) {
    d = addDays(d, 1);
    if (!isWeekend(d)) n--;
  }
  return d;
}

/** The next three Mondays that leave at least five days to have the first call. */
export function startOptions(today = new Date()): Date[] {
  let d = addDays(today, 5);
  while (d.getDay() !== 1) d = addDays(d, 1);
  return [d, addDays(d, 7), addDays(d, 14)];
}

export function plan(start: Date) {
  const live = addWorkingDays(start, OFFER.liveDay);
  return {
    kickoff: atNoon(start),
    demo: addWorkingDays(start, OFFER.demoDay),
    live,
    fixesEnd: addDays(live, OFFER.fixDays),
  };
}

export const fmt = (d: Date) =>
  d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
export const fmtLong = (d: Date) =>
  d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
