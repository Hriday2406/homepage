// The line shown when a game ends, chosen by the share of the year's contributions eaten.

import { fill, formatCount } from "@/lib/template";

export type EndingCopy = {
  none: string;
  few: string;
  months: string;
  month: string;
  most: string;
  all: string;
};

type Result = {
  eaten: number;
  /** Every cell with contributions was eaten. */
  cleared: boolean;
  /** The grid's days in order, with their real counts. */
  days: { date: string; n: number }[];
};

const monthOf = (iso: string) => {
  const date = new Date(`${iso}T00:00:00Z`);
  return { name: date.toLocaleString("en-US", { month: "long", timeZone: "UTC" }), year: date.getUTCFullYear() };
};

/**
 * "From December 2025 to March 2026": adds up the year from its first day until it reaches
 * `eaten`, so the line says how much of the year that many contributions took.
 */
function monthRange(days: Result["days"], eaten: number): { month: string } | { from: string; to: string } {
  let sum = 0;
  let last = days[days.length - 1];
  for (const day of days) {
    sum += day.n;
    if (sum >= eaten) {
      last = day;
      break;
    }
  }
  const from = monthOf(days[0].date);
  const to = monthOf(last.date);
  if (from.name === to.name && from.year === to.year) return { month: from.name };
  const years = from.year !== to.year;
  return { from: years ? `${from.name} ${from.year}` : from.name, to: years ? `${to.name} ${to.year}` : to.name };
}

export function endingLine(copy: EndingCopy, { eaten, cleared, days }: Result) {
  const total = days.reduce((sum, day) => sum + day.n, 0);
  const share = total > 0 ? eaten / total : 0;
  const n = formatCount(eaten);
  if (cleared) return copy.all;
  if (eaten === 0) return copy.none;
  if (share < 0.1) return fill(copy.few, { n });
  if (share >= 0.9) return fill(copy.most, { p: Math.min(99, Math.floor(share * 100)) });
  const range = monthRange(days, eaten);
  return "month" in range ? fill(copy.month, { n, month: range.month }) : fill(copy.months, { n, ...range });
}
