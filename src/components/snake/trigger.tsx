"use client";

// Today's cell in the contributions grid. On the server, and on phones and tablets, it's a
// plain cell like the rest. With a mouse or trackpad it becomes a button with a faint pulse
// that starts the snake game, which is only downloaded on the first click.

import { useSyncExternalStore, type HTMLAttributes } from "react";
import { FINE_POINTER } from "@/lib/gsap";
import { fill } from "@/lib/template";
import { DURATION_S } from "./game";
import type { GameCopy } from "./play";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(FINE_POINTER);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const canPlay = () => window.matchMedia(FINE_POINTER).matches;
// The server never knows, so the first render is always the plain cell and hydration matches.
const onServer = () => false;

type Props = {
  /** The cell's class and data attributes, as the other cells have them. */
  cell: HTMLAttributes<HTMLElement> & Record<`data-${string}`, string | number | undefined>;
  label: string;
  /** The custom cursor's word over the cell. */
  cursor: string;
  copy: GameCopy;
};

export function Trigger({ cell, label, cursor, copy }: Props) {
  const playable = useSyncExternalStore(subscribe, canPlay, onServer);
  if (!playable) return <span {...cell} />;

  const start = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget;
    const { play } = await import("./play");
    play(button, copy);
  };

  return (
    <button
      type="button"
      {...cell}
      className={`${cell.className} contrib-play`}
      data-cursor={cursor}
      aria-label={fill(label, { s: DURATION_S })}
      onClick={start}
    />
  );
}
