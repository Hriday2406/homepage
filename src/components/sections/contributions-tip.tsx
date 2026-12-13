"use client";

// Hovering a day in the contributions grid shows a small card above it with the date and the
// day's total. On touch screens a tap does, and sliding the finger along the grid moves the
// card from day to day; it stays after the finger lifts, until a tap anywhere else. Days with
// nothing on them show no card, and nor does today's square, which belongs to the snake game.
// Hidden while the game is played (globals.css). The numbers come from the cells' data
// attributes (contributions.tsx), so the grid itself stays server-rendered.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { fill, formatCount } from "@/lib/template";

// The grid's dates are plain days, so they're read and shown in UTC to stay on the same day.
const dateFormat = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

type Copy = { total: string; one: string };
type Tip = { date: string; total: number; x: number; y: number };

export function GridTip({ copy }: { copy: Copy }) {
  const ref = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);
  // The last day shown stays in place while the card fades out.
  const [tip, setTip] = useState<Tip | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>("[data-contrib]");
    const grid = root?.querySelector<HTMLElement>("[data-grid]");
    if (!root || !grid) return;

    // The day whose card shows is outlined (data-tip, globals.css).
    let marked: HTMLElement | null = null;
    const mark = (cell: HTMLElement | null) => {
      if (cell === marked) return;
      marked?.removeAttribute("data-tip");
      cell?.setAttribute("data-tip", "");
      marked = cell;
    };
    const hide = () => {
      setShown(false);
      mark(null);
    };

    // A mouse over a cell, or a finger landing on one or sliding onto it (see `down`).
    const over = (e: PointerEvent) => {
      const cell = e.target instanceof Element ? e.target.closest<HTMLElement>(".contrib-cell") : null;
      const total = Number(cell?.dataset.n) || 0;
      if (!cell || !total || cell.classList.contains("contrib-play") || root.hasAttribute("data-playing")) {
        hide();
        return;
      }
      const box = cell.getBoundingClientRect();
      const at = root.getBoundingClientRect();
      setTip({ date: cell.dataset.date ?? "", total, x: box.left - at.left + box.width / 2, y: box.top - at.top });
      setShown(true);
      mark(cell);
    };
    // A touch otherwise stays with the cell it started on, and the cells it slides onto never
    // hear about it. Sliding up or down still scrolls the page (touch-action in globals.css).
    const down = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId);
    };
    // A mouse leaving the grid takes the card with it; a lifted finger leaves it up.
    const leave = (e: PointerEvent) => {
      if (e.pointerType !== "touch") hide();
    };
    const elsewhere = (e: PointerEvent) => {
      if (!(e.target instanceof Node && grid.contains(e.target))) hide();
    };

    grid.addEventListener("pointerover", over);
    grid.addEventListener("pointerdown", down);
    grid.addEventListener("pointerleave", leave);
    document.addEventListener("pointerdown", elsewhere);
    return () => {
      grid.removeEventListener("pointerover", over);
      grid.removeEventListener("pointerdown", down);
      grid.removeEventListener("pointerleave", leave);
      document.removeEventListener("pointerdown", elsewhere);
      mark(null);
    };
  }, []);

  // Centre the card over the day, but keep it inside the grid's width near either end; the
  // arrow still points at the day.
  useLayoutEffect(() => {
    const el = ref.current;
    const width = el?.parentElement?.clientWidth;
    if (!el || !tip || !width) return;
    const half = el.offsetWidth / 2;
    const left = Math.min(width - half, Math.max(half, tip.x));
    el.style.left = `${left}px`;
    el.style.top = `${tip.y - 10}px`;
    arrowRef.current?.style.setProperty("left", `${tip.x - left + half}px`);
  }, [tip]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-contrib-tip
      className={`pointer-events-none absolute top-0 left-0 z-20 -translate-x-1/2 rounded-xl border border-navb bg-nav px-3.5 py-2.5 font-mono text-[11px] whitespace-nowrap text-tx shadow-[0_14px_34px_rgba(0,0,0,0.3)] transition-[opacity,translate] duration-200 ${
        shown ? "-translate-y-full opacity-100" : "translate-y-[calc(-100%_+_4px)] opacity-0"
      }`}
    >
      {tip && (
        <>
          <p className="tracking-[0.1em] text-mu uppercase">{dateFormat.format(new Date(`${tip.date}T00:00:00Z`))}</p>
          <p className="mt-1 text-[13px] text-ink">{tip.total === 1 ? copy.one : fill(copy.total, { n: formatCount(tip.total) })}</p>
        </>
      )}
      <span ref={arrowRef} className="absolute top-full left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border-r border-b border-navb bg-nav" />
    </div>
  );
}
