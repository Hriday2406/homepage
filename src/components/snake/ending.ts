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

/** One of the endings, with what goes in its {placeholders}. */
export type Ending = {
  template: string;
  /** Numbers count up on the end card; text goes in as it is. */
  values: Record<string, string | number>;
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

export function pickEnding(copy: EndingCopy, { eaten, cleared, days }: Result): Ending {
  const total = days.reduce((sum, day) => sum + day.n, 0);
  const share = total > 0 ? eaten / total : 0;
  if (cleared) return { template: copy.all, values: {} };
  if (eaten === 0) return { template: copy.none, values: {} };
  if (share < 0.1) return { template: copy.few, values: { n: eaten } };
  if (share >= 0.9) return { template: copy.most, values: { p: Math.min(99, Math.floor(share * 100)) } };
  const range = monthRange(days, eaten);
  return "month" in range
    ? { template: copy.month, values: { n: eaten, month: range.month } }
    : { template: copy.months, values: { n: eaten, ...range } };
}

/** The ending as plain text, for screen readers. */
export const endingText = ({ template, values }: Ending) =>
  fill(template, Object.fromEntries(Object.entries(values).map(([k, v]) => [k, typeof v === "number" ? formatCount(v) : v])));
