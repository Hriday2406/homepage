// The contributions grid at the bottom of About: a year of commits, reviews and issues from
// every account in site.ts, added together. Today's cell starts the snake game
// (components/snake), as does a button under the grid on touch screens. Rendered on the
// server; only those two and the day card have any JavaScript.

import { Fragment } from "react";
import { site } from "@/content/site";
import type { Contributions as Data, Day } from "@/lib/contributions";
import { fill, formatCount } from "@/lib/template";
import { Intro, Pad } from "@/components/snake/controls";
import { TouchPlay, Trigger } from "@/components/snake/trigger";
import { GridTip } from "./contributions-tip";

/** Weeks shown below 640px, the most recent ones. */
const PHONE_WEEKS = 26;

const cellProps = (day: Day | null, x: number, y: number) =>
  day
    ? { className: "contrib-cell", "data-x": x, "data-y": y, "data-n": day.count, "data-level": day.level, "data-date": day.date }
    : { className: "contrib-cell", "data-x": x, "data-y": y, "data-none": "" };

export function Contributions({ data }: { data: Data }) {
  const copy = site.about.contributions;
  const weeks = data.weeks.length;
  const phoneHidden = (w: number) => (w < weeks - PHONE_WEEKS ? "max-sm:hidden" : "");

  // Today is the newest day: the last one in the last column.
  const todayY = data.weeks[weeks - 1].findLastIndex((day) => day !== null);

  // Split at its " · " so a narrow screen wraps it between parts, never inside one.
  // {total} is left in place here and becomes the number that counts up.
  const captionParts = fill(copy.caption, {
    days: formatCount(data.activeDays),
    weeks: data.activeWeeks === weeks ? copy.everyWeek : fill(copy.someWeeks, { active: data.activeWeeks, all: weeks }),
  }).split(" · ");
  const { label, cursor, intro, pad, ...rest } = copy.game;
  const game = { ...rest, title: intro.title };
  const sources = data.hosts.length > 1 ? copy.sources.both : copy.sources[data.hosts[0]];

  return (
    <div data-contrib className="relative mt-[clamp(8px,3vw,40px)] min-w-0 basis-full">
      <GridTip copy={copy.tip} />
      {/* The dimmed page behind the grid during a game (globals.css) */}
      <div data-snake-scrim aria-hidden="true" className="snake-scrim" />

      {/* What lifts above the page during a game: the caption, the months and the grid, with
          the intro card above them and the touch pad below */}
      <div data-snake-stage className="snake-stage">
        <Intro copy={intro} />
        <div data-reveal className="mb-4 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 font-mono text-[12px] tracking-[0.04em] text-mu sm:text-[13px]">
          {/* The caption, and the game's status line in the same place while it's played */}
          <div className="grid">
            <p data-contrib-caption className="[grid-area:1/1]">
              {captionParts.map((part, i) => {
                const [before, after] = part.split("{total}");
                return (
                  <Fragment key={part}>
                    {i > 0 && " · "}
                    <span className="whitespace-nowrap">
                      {before}
                      {after !== undefined && (
                        <>
                          <span data-count={data.total}>{formatCount(data.total)}</span>
                          {after}
                        </>
                      )}
                    </span>
                  </Fragment>
                );
              })}
            </p>
            <p data-contrib-game aria-hidden="true" className="[grid-area:1/1]" />
          </div>
          <p>{sources}</p>
          <p data-contrib-live aria-live="polite" className="sr-only" />
        </div>

        <div aria-hidden="true" className="mb-2 flex gap-[2px] font-mono text-[11px] text-mu sm:gap-[3px]">
          {data.weeks.map((_, w) => {
            const month = data.months.find((m) => m.week === w);
            return (
              <span key={w} className={`relative h-4 min-w-0 flex-1 ${phoneHidden(w)}`}>
                {month && (
                  <span data-month className="absolute top-0 left-0 whitespace-nowrap">
                    {month.label}
                  </span>
                )}
              </span>
            );
          })}
        </div>

        <div className="relative">
          <div data-grid className="flex gap-[2px] sm:gap-[3px]">
            {data.weeks.map((week, x) => (
              <div key={x} data-week className={`flex min-w-0 flex-1 flex-col gap-[2px] sm:gap-[3px] ${phoneHidden(x)}`}>
                {week.map((day, y) =>
                  x === weeks - 1 && y === todayY ? (
                    <Trigger key={y} cell={cellProps(day, x, y)} label={label} cursor={cursor} copy={game} />
                  ) : (
                    <span key={y} {...cellProps(day, x, y)} />
                  ),
                )}
              </div>
            ))}
          </div>

          {/* The card over the grid when a game ends: snake/play.ts fills it in and shows it.
              Screen readers hear the same ending from data-contrib-live. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 grid place-items-center">
            <div
              data-contrib-over
              className="invisible w-max max-w-[min(100%,640px)] rounded-2xl border border-navb bg-nav px-[clamp(20px,3vw,40px)] py-[clamp(16px,2.2vw,28px)] text-center opacity-0 shadow-[0_24px_60px_rgba(0,0,0,0.35)]"
            >
              <p data-over-title className="eyebrow text-act" />
              <p
                data-over-line
                className="mt-2 text-[clamp(22px,2.8vw,38px)] leading-[1.15] font-semibold tracking-[-0.03em] text-balance text-ink"
              />
              <p data-over-best className="mt-3 font-mono text-[12px] tracking-[0.04em] text-mu empty:hidden" />
            </div>
          </div>
        </div>
        <Pad copy={pad} />
      </div>

      {/* Points up at today's column: the arrow sits in a box one column wide. Beside it, a
          line for a mouse or trackpad, or on touch screens the button that starts the game. */}
      <div data-contrib-hint className="mt-3 flex items-center justify-end gap-1.5 font-mono text-[12px] tracking-[0.04em] text-act">
        <span aria-hidden="true" className="touch:hidden">
          {copy.hint}
        </span>
        <TouchPlay text={copy.hintTouch} copy={game} />
        <span aria-hidden="true" className="w-[calc((100%-50px)/26)] text-center text-[14px] leading-none sm:w-[calc((100%-156px)/53)]">
          ↑
        </span>
      </div>
    </div>
  );
}
