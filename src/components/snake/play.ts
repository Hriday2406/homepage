// Runs the snake on the contributions grid: reads the board from the cells, moves the snake
// on a fixed step, draws it with data attributes (styled in globals.css), keeps the clock and
// the status line, and plays the ending. Loaded only when someone starts a game.

import { gsap, reducedMotion } from "@/lib/gsap";
import { fill, formatCount } from "@/lib/template";
import { BITE_PENALTY_S, CELLS_PER_S, createGame, DURATION_S, step, turn, type Dir, type GameEvent } from "./game";
import { endingLine, type EndingCopy } from "./ending";

export type GameCopy = {
  started: string;
  status: string;
  bite: string;
  regrow: string;
  newBest: string;
  endings: EndingCopy;
};

// The ending, in seconds: the snake fades, its trail stays a moment, the eaten cells grow
// back from left to right, and the line stays up a little longer before the caption returns.
const SNAKE_FADE_S = 0.4;
const TRAIL_HOLD_S = 1;
const REGROW_S = 1.2;
const LINE_HOLD_S = 2.5;
/** How long "merge conflict" replaces the status line after a bite. */
const BITE_NOTE_MS = 900;
/** The game pauses while less than this share of the grid is on screen. */
const VISIBLE_SHARE = 0.5;
const BEST_KEY = "contributions-snake-best";

// By key position, so WASD works on any keyboard layout.
const KEYS: Record<string, Dir> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyW: "up",
  KeyS: "down",
  KeyA: "left",
  KeyD: "right",
};

const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
};
const saveBest = (score: number) => {
  try {
    localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Storage blocked: the record just isn't kept.
  }
};

const setText = (el: HTMLElement, text: string) => {
  if (el.textContent !== text) el.textContent = text;
};

let running = false;

/** Starts a game from today's cell (`trigger`). Does nothing while one is already running or ending. */
export function play(trigger: HTMLElement, copy: GameCopy) {
  const root = trigger.closest<HTMLElement>("[data-contrib]");
  const grid = root?.querySelector<HTMLElement>("[data-grid]");
  const status = root?.querySelector<HTMLElement>("[data-contrib-game]");
  const live = root?.querySelector<HTMLElement>("[data-contrib-live]");
  if (running || !root || !grid || !status || !live) return;
  running = true;

  // The board is the week columns on screen: a narrow window hides the oldest ones.
  const columns = [...grid.querySelectorAll<HTMLElement>("[data-week]")].filter((c) => c.getClientRects().length > 0);
  const width = columns.length;
  const height = 7;
  const cells: HTMLElement[] = [];
  const counts: number[] = [];
  const days: { date: string; n: number }[] = [];
  columns.forEach((column, x) =>
    Array.from(column.children as HTMLCollectionOf<HTMLElement>).forEach((el, y) => {
      const n = Number(el.dataset.n) || 0;
      cells[y * width + x] = el;
      counts[y * width + x] = n;
      if (el.dataset.date) days.push({ date: el.dataset.date, n });
    }),
  );
  const start = Number(trigger.dataset.y) * width + columns.indexOf(trigger.parentElement as HTMLElement);

  const game = createGame({ width, height, counts }, start);
  const stepS = 1 / CELLS_PER_S;
  let timeLeft = DURATION_S;
  let pending = 0; // time not yet spent on steps
  let last = performance.now();
  let frameId = 0;
  let biteUntil = 0;
  let cleared = false;
  let ended = false;
  let tabHidden = document.hidden;
  let offscreen = false;
  let drawn: number[] = [];

  const draw = () => {
    for (const i of drawn) cells[i].removeAttribute("data-s");
    game.snake.forEach((i, k) => cells[i].setAttribute("data-s", k === 0 ? "head" : "body"));
    drawn = [...game.snake];
  };

  const clock = () => {
    const s = Math.max(0, Math.ceil(timeLeft));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };
  const showStatus = () =>
    setText(
      status,
      performance.now() < biteUntil
        ? fill(copy.bite, { s: BITE_PENALTY_S })
        : fill(copy.status, { time: clock(), n: formatCount(game.eaten) }),
    );

  // The cut-off piece flashes in the accent colour (data-bite). Removing the attribute and
  // reading layout first restarts the flash if the same cell is cut again.
  const flash = (el: HTMLElement) => {
    el.removeAttribute("data-bite");
    void el.offsetWidth;
    el.setAttribute("data-bite", "");
  };

  const handle = (events: GameEvent[]) => {
    for (const event of events) {
      if (event.type === "ate") cells[event.cell].setAttribute("data-eaten", "");
      else if (event.type === "bit") {
        timeLeft -= BITE_PENALTY_S;
        biteUntil = performance.now() + BITE_NOTE_MS;
        event.cut.forEach((i) => flash(cells[i]));
      } else cleared = true;
    }
  };

  // Paused while the tab is hidden, the grid is mostly scrolled away, or the menu is open.
  const paused = () => tabHidden || offscreen || document.querySelector("dialog[open]") !== null;

  // A fixed step: the snake moves CELLS_PER_S cells a second whatever the frame rate.
  const frame = (now: number) => {
    // Capped, so coming back from a pause never makes the snake jump.
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (!paused()) {
      timeLeft -= dt;
      pending += dt;
      let moved = false;
      while (pending >= stepS && !cleared) {
        pending -= stepS;
        handle(step(game));
        moved = true;
      }
      if (moved) draw();
      if (cleared || timeLeft <= 0) return end();
    }
    showStatus();
    frameId = requestAnimationFrame(frame);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      end();
      return;
    }
    const dir = KEYS[e.code];
    // Arrow keys and Space would otherwise scroll the page.
    if (dir || e.code === "Space") e.preventDefault();
    if (dir) turn(game, dir);
  };
  const onVisibility = () => {
    tabHidden = document.hidden;
  };
  const observer = new IntersectionObserver(
    ([entry]) => {
      offscreen = entry.intersectionRatio < VISIBLE_SHARE;
    },
    { threshold: [0, VISIBLE_SHARE, 1] },
  );

  const end = () => {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(frameId);
    window.removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onVisibility);
    observer.disconnect();

    const newBest = game.eaten > readBest();
    if (newBest) saveBest(game.eaten);
    const line = endingLine(copy.endings, { eaten: game.eaten, cleared, days }) + (newBest ? ` · ${copy.newBest}` : "");
    setText(status, line);
    live.textContent = line;

    const reduce = reducedMotion();
    const snake = drawn.map((i) => cells[i]);
    const eaten = cells.flatMap((el, i) => (el.hasAttribute("data-eaten") ? [{ el, x: i % width }] : []));

    const tl = gsap.timeline();
    if (!reduce) tl.to(snake, { opacity: 0, duration: SNAKE_FADE_S, ease: "power2.out" });
    tl.call(() => {
      snake.forEach((el) => {
        el.removeAttribute("data-s");
        el.style.opacity = "";
      });
      drawn = [];
    });
    // The eaten cells grow back column by column (all at once with reduced motion).
    tl.call(() => setText(status, `${line} · ${copy.regrow}`), [], `+=${TRAIL_HOLD_S}`);
    const regrowAt = tl.duration();
    for (const { el, x } of eaten) {
      const at = reduce ? regrowAt : regrowAt + (x / Math.max(1, width - 1)) * REGROW_S;
      tl.call(
        () => {
          el.removeAttribute("data-eaten");
          el.setAttribute("data-regrow", "");
        },
        [],
        at,
      );
    }
    tl.call(() => setText(status, line), [], regrowAt + (reduce ? 0 : REGROW_S));
    tl.call(finish, [], `+=${LINE_HOLD_S}`);
  };

  // Back to the plain grid and caption, ready for another game.
  const finish = () => {
    for (const el of cells) {
      for (const name of ["data-s", "data-eaten", "data-bite", "data-regrow"]) el.removeAttribute(name);
    }
    root.removeAttribute("data-playing");
    status.textContent = "";
    live.textContent = "";
    // Focus goes back to today's cell, unless the visitor has moved it somewhere else on purpose.
    const focused = document.activeElement;
    if (!focused || focused === document.body || root.contains(focused)) trigger.focus({ preventScroll: true });
    running = false;
  };

  root.setAttribute("data-playing", "");
  live.textContent = copy.started;
  window.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisibility);
  observer.observe(grid);
  draw();
  showStatus();
  frameId = requestAnimationFrame(frame);
}
