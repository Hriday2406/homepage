"use client";

// What starts the snake game, which is only downloaded on the first press: today's cell in the
// contributions grid, a button with a faint pulse, and on touch screens, where that cell is
// too small to tap reliably, a "play" button under it. On the server today's cell is a plain
// cell like the rest and the touch button isn't there, so nothing shows that can't work yet.

import { useSyncExternalStore, type HTMLAttributes } from "react";
import type { GameCopy } from "./play";

const noChange = () => () => {};
// The server never knows, so the first render matches it and hydration does too.
const useHydrated = () =>
  useSyncExternalStore(
    noChange,
    () => true,
    () => false,
  );

const start = async (trigger: HTMLElement, copy: GameCopy, opener?: HTMLElement) => {
  const { play } = await import("./play");
  play(trigger, copy, opener);
};

type Props = {
  /** The cell's class and data attributes, as the other cells have them. */
  cell: HTMLAttributes<HTMLElement> & Record<`data-${string}`, string | number | undefined>;
  label: string;
  /** The custom cursor's word over the cell. */
  cursor: string;
  copy: GameCopy;
};

export function Trigger({ cell, label, cursor, copy }: Props) {
  if (!useHydrated()) return <span {...cell} />;
  return (
    <button
      type="button"
      {...cell}
      className={`${cell.className} contrib-play`}
      data-cursor={cursor}
      aria-label={label}
      onClick={(e) => start(e.currentTarget, copy)}
    />
  );
}

/** The touch screens' button under the grid: it starts the game on today's cell. Filled like
 *  the intro's Start button, with the timeline dot's pulse, so it reads as the thing to press. */
export function TouchPlay({ text, copy }: { text: string; copy: GameCopy }) {
  if (!useHydrated()) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        const today = e.currentTarget.closest("[data-contrib]")?.querySelector<HTMLElement>(".contrib-play");
        if (today) start(today, copy, e.currentTarget);
      }}
      className="pulse inline-flex min-h-11 items-center gap-2 rounded-full bg-ac px-5 font-mono text-[13px] tracking-[0.1em] text-on uppercase transition-[scale] duration-150 active:scale-95 mouse:hidden"
    >
      <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
        <path d="M2 1.2v7.6a.6.6 0 0 0 .9.5l6.2-3.8a.6.6 0 0 0 0-1L2.9.7a.6.6 0 0 0-.9.5Z" />
      </svg>
      {text}
    </button>
  );
}
