// The snake game's own pieces of the grid, rendered on the server and hidden until a game is
// opened: the intro card above the grid and the touch pad below it. play.ts shows the card
// and fills in its title and best score; pad.ts listens to the pad, which globals.css shows
// on touch screens during a game.

import type { ReactNode } from "react";
import { site } from "@/content/site";
import { fill } from "@/lib/template";
import { BITE_PENALTY_S, DURATION_S, type Dir } from "./game";

type Copy = (typeof site)["about"]["contributions"]["game"];

const Cap = ({ children }: { children: ReactNode }) => (
  <kbd className="inline-grid h-6 min-w-6 place-items-center rounded-md border border-ln bg-pg px-1.5 font-mono text-[11px] leading-none text-ink shadow-[0_1px_0_var(--ln)]">
    {children}
  </kbd>
);

/** The card above the grid before a game starts: what it is, the rules, the controls and Start. */
export function Intro({ copy }: { copy: Copy["intro"] }) {
  return (
    <div
      data-snake-intro
      role="dialog"
      aria-labelledby="snake-intro-line"
      className="invisible absolute inset-x-0 bottom-[calc(100%+var(--sheet-pad)+14px)] z-30 mx-auto w-[min(100%,520px)] rounded-2xl border border-navb bg-nav p-[clamp(18px,2.4vw,28px)] opacity-0 shadow-[0_24px_60px_rgba(0,0,0,0.35)]"
    >
      <div className="flex items-baseline justify-between gap-4">
        <p data-intro-title className="eyebrow text-act">
          {fill(copy.title, { s: DURATION_S })}
        </p>
        <p data-intro-best className="font-mono text-[12px] tracking-[0.04em] whitespace-nowrap text-mu" />
      </div>
      <p id="snake-intro-line" className="mt-2 text-[clamp(22px,2.6vw,32px)] leading-[1.15] font-semibold tracking-[-0.03em] text-ink">
        {copy.line}
      </p>
      <ul className="mt-3.5 flex flex-col gap-1.5 text-[14px] leading-normal text-tx2 sm:text-[15px]">
        {copy.rules.map((rule) => (
          <li key={rule} className="flex gap-2.5">
            <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-[2px] bg-ac" />
            {fill(rule, { bite: BITE_PENALTY_S })}
          </li>
        ))}
      </ul>
      {/* The keys, for a mouse or trackpad; touch screens have the pad, named by the Start line */}
      <p className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-2 font-mono text-[12px] text-mu touch:hidden">
        <Cap>↑</Cap>
        <Cap>←</Cap>
        <Cap>↓</Cap>
        <Cap>→</Cap>
        <span className="mr-3 ml-1">{copy.steer}</span>
        <Cap>esc</Cap>
        <span className="ml-1">{copy.stop}</span>
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <button
          type="button"
          data-intro-start
          className="btn-fill inline-flex min-h-11 items-center gap-2 rounded-full bg-ac px-5 font-mono text-[13px] tracking-[0.1em] text-on uppercase transition-colors [--fill:var(--color-ink)] hover:text-pg focus-visible:text-pg"
        >
          <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
            <path d="M2 1.2v7.6a.6.6 0 0 0 .9.5l6.2-3.8a.6.6 0 0 0 0-1L2.9.7a.6.6 0 0 0-.9.5Z" />
          </svg>
          {copy.start}
        </button>
        <span className="font-mono text-[12px] tracking-[0.04em] text-mu">
          <span className="touch:hidden">{copy.orKeys}</span>
          <span className="mouse:hidden">{copy.orPad}</span>
        </span>
        <button
          type="button"
          data-intro-cancel
          className="ml-auto min-h-11 font-mono text-[12px] tracking-[0.04em] text-mu underline-offset-4 hover:text-ink hover:underline"
        >
          {copy.cancel}
        </button>
      </div>
    </div>
  );
}

const ARROW: Record<Dir, string> = { up: "rotate-0", right: "rotate-90", down: "rotate-180", left: "-rotate-90" };

const Key = ({ dir, label, className }: { dir: Dir; label: string; className: string }) => (
  <button type="button" data-key={dir} aria-label={label} className={`snake-key ${className}`}>
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" className={ARROW[dir]}>
      <path d="M8 3.2a.9.9 0 0 1 .72.36l4.6 6.1a.9.9 0 0 1-.72 1.44H3.4a.9.9 0 0 1-.72-1.44l4.6-6.1A.9.9 0 0 1 8 3.2Z" />
    </svg>
  </button>
);

/** The touch pad below the grid: a cross of direction keys, and a stop key beside it. */
export function Pad({ copy }: { copy: Copy["pad"] }) {
  return (
    <div data-snake-pad className="snake-pad absolute inset-x-0 top-[calc(100%+var(--sheet-pad)+18px)]">
      <button type="button" data-key="stop" className="snake-stop self-end justify-self-start">
        <span aria-hidden="true" className="size-2 rounded-[2px] bg-current" />
        {copy.stop}
      </button>
      <div className="grid grid-cols-3 gap-(--pad-gap)">
        <Key dir="up" label={copy.up} className="col-start-2" />
        <Key dir="left" label={copy.left} className="col-start-1 row-start-2" />
        <span aria-hidden="true" className="snake-hub col-start-2 row-start-2" />
        <Key dir="right" label={copy.right} className="col-start-3 row-start-2" />
        <Key dir="down" label={copy.down} className="col-start-2 row-start-3" />
      </div>
    </div>
  );
}
