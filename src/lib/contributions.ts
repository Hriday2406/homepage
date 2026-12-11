// The contributions grid's data: every account's day-by-day counts for the last year, added
// together into one calendar. Runs on the server only: when the page is built, and when it's
// rebuilt once a day (export const revalidate in app/page.tsx).
//
// GitHub: one GraphQL request for all its accounts, with GITHUB_TOKEN. The token only signs
// the request in: the calendars are public profile data, so a token with no permissions is
// enough. A profile with "Private contributions" switched on includes those as counts.
// GitLab: the public calendar its profile page uses, no token. It includes private projects
// only while "Include private contributions on my profile" is on.
//
// Each source is optional: if one fails, the grid shows the others.

import { site } from "@/content/site";

export type Host = "github" | "gitlab";
export type Level = 0 | 1 | 2 | 3 | 4;
export type Day = { date: string; count: number; level: Level };
export type Contributions = {
  /** 53 columns of 7 days, Sunday to Saturday, ending with today's week. null is a day after today. */
  weeks: (Day | null)[][];
  total: number;
  activeDays: number;
  activeWeeks: number;
  /** Where each month's label goes: above the first week that starts in it. */
  months: { label: string; week: number }[];
  /** The hosts that made it in, for the caption. */
  hosts: Host[];
};

const WEEKS = 53;
const DAY_MS = 86_400_000;
const TIMEOUT_MS = 10_000;
/** A month label closer than this many weeks to the next one is dropped, so they never overlap. */
const MIN_LABEL_GAP = 3;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Date (YYYY-MM-DD) → contributions that day. */
type Calendar = Map<string, number>;
type Source = { host: Host; login: string; calendar: Calendar };

type GitHubUser = {
  contributionsCollection: {
    contributionCalendar: { weeks: { contributionDays: { date: string; contributionCount: number }[] }[] };
  };
};

const warn = (message: string) => console.warn(`Contributions grid: ${message}`);

async function fromGitHub(logins: string[], token: string): Promise<Source[]> {
  const users = logins.map((login, i) => `u${i}: user(login: ${JSON.stringify(login)}) { ...calendar }`).join("\n");
  const query = `query {
    ${users}
  }
  fragment calendar on User {
    contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } }
  }`;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const json = (await res.json()) as { data?: Record<string, GitHubUser | null> };

  // An account that's missing (renamed, say) is left out; the others still count.
  return logins.flatMap((login, i) => {
    const user = json.data?.[`u${i}`];
    if (!user) {
      warn(`GitHub has no user ${login}, left out`);
      return [];
    }
    const days = user.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
    return [{ host: "github" as const, login, calendar: new Map(days.map((d) => [d.date, d.contributionCount])) }];
  });
}

async function fromGitLab(login: string): Promise<Source> {
  const res = await fetch(`https://gitlab.com/users/${encodeURIComponent(login)}/calendar.json`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`GitLab answered ${res.status} for ${login}`);
  const json: unknown = await res.json();
  if (!json || typeof json !== "object" || Array.isArray(json)) throw new Error(`GitLab sent an unexpected calendar for ${login}`);
  // Only days with activity are listed.
  const days = Object.entries(json).filter((entry): entry is [string, number] => typeof entry[1] === "number");
  return { host: "gitlab", login, calendar: new Map(days) };
}

const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (date: Date) => date.toISOString().slice(0, 10);
/** Today's date where Hriday lives, for when GitHub isn't there to say. */
const localToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: site.timeZone }).format(new Date());

/** Lays the calendars out as one grid: 53 weeks, ending with today's. */
function build(sources: Source[]): Contributions {
  // Today is the newest day in GitHub's calendar. GitLab's only lists active days, so without
  // GitHub it's today's date in site.timeZone.
  const github = sources.find((s) => s.host === "github");
  const today = github ? [...github.calendar.keys()].sort().at(-1) ?? localToday() : localToday();
  const end = toDate(today);
  const start = end.getTime() - (end.getUTCDay() + (WEEKS - 1) * 7) * DAY_MS; // the Sunday 52 weeks before today's week
  const dates = Array.from({ length: WEEKS * 7 }, (_, i) => toIso(new Date(start + i * DAY_MS)));

  const counts = new Map(dates.map((date) => [date, sources.reduce((sum, s) => sum + (s.calendar.get(date) ?? 0), 0)]));

  // Levels split the year's non-zero days into quarters, as GitHub does, so one very busy day
  // doesn't make every other day look faint.
  const busy = [...counts.values()].filter((n) => n > 0).sort((a, b) => a - b);
  const quartile = (q: number) => busy[Math.floor((busy.length - 1) * q)] ?? 0;
  const cuts = [quartile(0.25), quartile(0.5), quartile(0.75)];
  const level = (n: number): Level => (n === 0 ? 0 : n <= cuts[0] ? 1 : n <= cuts[1] ? 2 : n <= cuts[2] ? 3 : 4);

  const weeks: (Day | null)[][] = [];
  const labels: Contributions["months"] = [];
  let total = 0;
  let activeDays = 0;
  let activeWeeks = 0;

  for (let w = 0; w < WEEKS; w++) {
    const week = dates.slice(w * 7, w * 7 + 7).map((date): Day | null => {
      if (date > today) return null;
      const count = counts.get(date) ?? 0;
      total += count;
      if (count > 0) activeDays++;
      return { date, count, level: level(count) };
    });
    if (week.some((day) => day && day.count > 0)) activeWeeks++;
    weeks.push(week);

    const month = toDate(dates[w * 7]).getUTCMonth();
    if (w === 0 || month !== toDate(dates[(w - 1) * 7]).getUTCMonth()) labels.push({ label: MONTHS[month], week: w });
  }

  const months = labels.filter((m, i) => !labels[i + 1] || labels[i + 1].week - m.week >= MIN_LABEL_GAP);
  const hosts = (["github", "gitlab"] as const).filter((host) => sources.some((s) => s.host === host));
  return { weeks, total, activeDays, activeWeeks, months, hosts };
}

/**
 * The grid's data, or null to leave the grid out. Each source that fails is skipped with a
 * warning (without GITHUB_TOKEN, GitHub is skipped). If nothing is left, or it all adds up to
 * zero, there's no grid: null while the site is being built (or in dev), and an error during
 * the daily rebuild, so Next keeps serving yesterday's page with its grid instead.
 */
export async function getContributions(): Promise<Contributions | null> {
  const { github, gitlab } = site.about.contributions.accounts;
  const token = process.env.GITHUB_TOKEN;
  if (!token) warn("GITHUB_TOKEN isn't set, so GitHub is left out");

  const results = await Promise.allSettled([
    token ? fromGitHub(github, token) : Promise.resolve([]),
    ...gitlab.map(fromGitLab),
  ]);
  const sources = results.flatMap((result) => {
    if (result.status === "fulfilled") return result.value;
    warn(`${result.reason instanceof Error ? result.reason.message : result.reason}, left out`);
    return [];
  });

  const data = sources.length > 0 ? build(sources) : null;
  if (data && data.total > 0) return data;

  const quiet = process.env.NEXT_PHASE === "phase-production-build" || process.env.NODE_ENV !== "production";
  if (!quiet) throw new Error("Contributions grid: no contributions from any source");
  warn("no contributions from any source, grid left out");
  return null;
}
