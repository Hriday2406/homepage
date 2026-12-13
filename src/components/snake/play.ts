// Runs the snake on the contributions grid. It lifts the grid into game mode (stage.ts) with
// the intro card above it, and the game starts on Start or the first arrow pressed. Then it
// reads the board from the cells, moves the snake on a fixed step, draws it with data
// attributes (styled in globals.css), keeps the clock and the status line, and plays the
// ending with its card over the grid. Keys steer it, and on touch screens the pad under the
// grid (pad.ts). Loaded only when someone starts a game.

import { finePointer, gsap, reducedMotion } from "@/lib/gsap";
import { fill, formatCount } from "@/lib/template";
import {
  BITE_PENALTY_S,
  CELLS_PER_S,
  createGame,
  DURATION_S,
  PHONE_CELLS_PER_S,
  PHONE_DURATION_S,
  step,
  turn,
  type Dir,
  type GameEvent,
} from "./game";
import { endingText, pickEnding, type Ending, type EndingCopy } from "./ending";
import { bindPad, type PadKey } from "./pad";
import { lift } from "./stage";

export type GameCopy = {
  /** The intro card's title, with the game's length as {s}. */
  title: string;
  started: string;
  status: string;
  /** The status line on touch screens, which have no Escape key. */
  statusTouch: string;
  bite: string;
  regrow: string;
  over: string;
  best: string;
  newBest: string;
  endings: EndingCopy;
};

// The intro card, in seconds: it comes in a beat after the grid starts to lift, and goes
// as the game starts.
const INTRO_DELAY_S = 0.15;
const INTRO_IN_S = 0.5;
const INTRO_OUT_S = 0.25;
// The ending, in seconds. The snake fades and, a beat later, the grid dims under the end card
// while its number counts up. The card stays up, then goes, the grid comes back, and the eaten
// cells grow back from left to right before the caption returns.
const SNAKE_FADE_S = 0.4;
const CARD_DELAY_S = 0.3;
const CARD_IN_S = 0.5;
const COUNT_UP_S = 1.2;
/** From the card arriving to it starting to leave. */
const CARD_HOLD_S = 3.5;
const CARD_OUT_S = 0.35;
const REGROW_S = 1.2;
/** After the last cell starts growing back, before the caption returns. */
const REGROW_HOLD_S = 0.5;
/** How faint the grid goes under the card: 1 is not at all, 0 is gone. */
const GRID_DIM = 0.3;
/** How long "merge conflict" replaces the status line after a bite. */
const BITE_NOTE_MS = 900;
/** The game pauses while less than this share of the grid is on screen. */
const VISIBLE_SHARE = 0.5;
/** How long a phone buzzes on a bite, in ms, where the browser allows it (not on iPhones). */
const BITE_BUZZ_MS = 40;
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

/**
 * Writes an ending into the card's line: text as text, each number in its own accent span.
 * Returns the spans with their numbers, for the count-up.
 */
const writeLine = (el: HTMLElement, { template, values }: Ending) => {
  el.replaceChildren();
  const numbers: { el: HTMLElement; end: number }[] = [];
  for (const part of template.split(/(\{\w+\})/)) {
    if (!part) continue;
    const key = /^\{(\w+)\}$/.exec(part)?.[1];
    const value = key !== undefined && key in values ? values[key] : part;
    if (typeof value === "number") {
      const span = document.createElement("span");
      span.className = "accent-serif inline-block text-right tabular-nums text-act";
      span.textContent = formatCount(value);
      numbers.push({ el: span, end: value });
      el.append(span);
    } else el.append(value);
  }
  return numbers;
};

/**
 * Opens a game on today's cell (`trigger`): the intro card first, then the game. `opener` is
 * what was pressed, which gets focus back at the end. Does nothing while a game is already on.
 */
export function play(trigger: HTMLElement, copy: GameCopy, opener: HTMLElement = trigger) {
  const root = trigger.closest<HTMLElement>("[data-contrib]");
  const find = (selector: string) => root?.querySelector<HTMLElement>(selector) ?? null;
  const grid = find("[data-grid]");
  const stage = find("[data-snake-stage]");
  const status = find("[data-contrib-game]");
  const live = find("[data-contrib-live]");
  const card = find("[data-contrib-over]");
  const intro = find("[data-snake-intro]");
  const pad = find("[data-snake-pad]");
  const scrim = find("[data-snake-scrim]");
  const introTitle = find("[data-intro-title]");
  const introBest = find("[data-intro-best]");
  const startButton = find("[data-intro-start]");
  const cancelButton = find("[data-intro-cancel]");
  if (running || !root || !grid || !stage || !status || !live || !card || !intro || !pad || !scrim) return;
  if (!introTitle || !introBest || !startButton || !cancelButton) return;
  running = true;

  // The board is the week columns on screen: phones hide the oldest ones, and play to their own tuning.
  const weeks = [...grid.querySelectorAll<HTMLElement>("[data-week]")];
  const columns = weeks.filter((c) => c.getClientRects().length > 0);
  const phone = columns.length < weeks.length;
  const touch = !finePointer();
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
  const durationS = phone ? PHONE_DURATION_S : DURATION_S;
  const stepS = 1 / (phone ? PHONE_CELLS_PER_S : CELLS_PER_S);
  const statusLine = touch ? copy.statusTouch : copy.status;
  const reduce = reducedMotion();
  const t = (s: number) => (reduce ? 0 : s);
  let phase: "intro" | "play" | "end" = "intro";
  let timeLeft = durationS;
  let pending = 0; // time not yet spent on steps
  let last = performance.now();
  let frameId = 0;
  let biteUntil = 0;
  let cleared = false;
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
        : fill(statusLine, { time: clock(), n: formatCount(game.eaten) }),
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
        if (touch && "vibrate" in navigator) navigator.vibrate(BITE_BUZZ_MS);
      } else cleared = true;
    }
  };

  // Paused while the tab is hidden, the grid is mostly scrolled away, or the menu is open.
  const paused = () => tabHidden || offscreen || document.querySelector("dialog[open]") !== null;

  // A fixed step: the snake moves the same number of cells a second whatever the frame rate.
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

  // Arrow keys and the pad steer; the first press also starts the game, heading that way.
  const steer = (dir: Dir) => {
    if (phase === "intro") begin(dir);
    else if (phase === "play") turn(game, dir);
  };
  // Escape and the pad's stop key: close the intro card, or end the game early.
  const stop = () => (phase === "intro" ? cancel() : end());

  const onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      stop();
      return;
    }
    const dir = KEYS[e.code];
    // Arrow keys would scroll the page, and Space press whatever has focus. Not in the intro,
    // where Space presses Start.
    if (dir || (e.code === "Space" && phase === "play")) e.preventDefault();
    if (dir) steer(dir);
  };
  const onPad = (key: PadKey) => (key === "stop" ? stop() : steer(key));
  const onStart = () => begin();
  // A click on the dimmed page closes the intro card, but never ends a game.
  const onScrim = () => {
    if (phase === "intro") cancel();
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
  const unbindPad = bindPad(pad, onPad);
  const unbind = () => {
    window.removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onVisibility);
    scrim.removeEventListener("click", onScrim);
    startButton.removeEventListener("click", onStart);
    cancelButton.removeEventListener("click", cancel);
    observer.disconnect();
    unbindPad();
  };

  const hideIntro = () =>
    gsap.to(intro, {
      autoAlpha: 0,
      y: t(-10),
      duration: t(INTRO_OUT_S),
      ease: "power2.in",
      overwrite: true,
      onComplete: () => gsap.set(intro, { clearProps: "all" }),
    });

  // From the intro card to the game. The snake is one square long, so it can set off any way.
  const begin = (dir?: Dir) => {
    if (phase !== "intro") return;
    phase = "play";
    root.setAttribute("data-phase", "play");
    if (dir) game.dir = dir;
    hideIntro();
    live.textContent = copy.started;
    last = performance.now();
    frameId = requestAnimationFrame(frame);
  };

  // Closing the intro card without playing.
  const cancel = () => {
    if (phase !== "intro") return;
    phase = "end";
    unbind();
    hideIntro();
    finish();
  };

  const end = () => {
    if (phase !== "play") return;
    phase = "end";
    root.setAttribute("data-phase", "end");
    cancelAnimationFrame(frameId);
    unbind();

    const best = readBest();
    const newBest = game.eaten > best;
    if (newBest) saveBest(game.eaten);
    const ending = pickEnding(copy.endings, { eaten: game.eaten, cleared, days });
    live.textContent = endingText(ending) + (newBest ? ` · ${copy.newBest}` : "");
    setText(status, "");

    // The card: its title, the ending with its numbers in the accent, and a personal best
    // chip, or the best so far if this game didn't beat it.
    const [title, lineEl, bestEl] = ["title", "line", "best"].map((name) => card.querySelector<HTMLElement>(`[data-over-${name}]`));
    if (title) title.textContent = copy.over;
    const numbers = lineEl ? writeLine(lineEl, ending) : [];
    let chip: HTMLElement | null = null;
    if (bestEl) {
      bestEl.replaceChildren();
      if (newBest) {
        chip = document.createElement("span");
        chip.className = "inline-block rounded-full bg-ac px-3 py-1 text-[11px] tracking-[0.12em] text-on uppercase";
        chip.textContent = copy.newBest;
        bestEl.append(chip);
      } else if (best > 0) bestEl.textContent = fill(copy.best, { n: formatCount(best) });
    }
    // Each number holds its final width while it counts, so the line doesn't shift.
    for (const { el } of numbers) el.style.minWidth = `${el.offsetWidth}px`;

    const snake = drawn.map((i) => cells[i]);
    const eaten = cells.flatMap((el, i) => (el.hasAttribute("data-eaten") ? [{ el, x: i % width }] : []));
    const dimmed = [grid, ...root.querySelectorAll<HTMLElement>("[data-month]")];

    const tl = gsap.timeline();
    if (!reduce) tl.to(snake, { opacity: 0, duration: SNAKE_FADE_S, ease: "power2.out" });
    tl.call(() => {
      snake.forEach((el) => {
        el.removeAttribute("data-s");
        el.style.opacity = "";
      });
      drawn = [];
    });

    const cardAt = t(CARD_DELAY_S);
    tl.to(dimmed, { opacity: GRID_DIM, duration: t(CARD_IN_S), ease: "power2.out" }, cardAt);
    tl.fromTo(
      card,
      { autoAlpha: 0, scale: reduce ? 1 : 0.9, y: t(12) },
      { autoAlpha: 1, scale: 1, y: 0, duration: t(CARD_IN_S), ease: "back.out(1.6)" },
      cardAt,
    );
    if (!reduce) {
      for (const { el, end } of numbers) {
        const n = { v: 0 };
        el.textContent = "0";
        tl.to(
          n,
          { v: end, duration: COUNT_UP_S, ease: "power3.out", onUpdate: () => setText(el, formatCount(Math.round(n.v))) },
          cardAt + CARD_IN_S * 0.4,
        );
      }
      if (chip) tl.from(chip, { autoAlpha: 0, scale: 0.4, duration: 0.45, ease: "back.out(2.2)" }, cardAt + CARD_IN_S * 0.4 + COUNT_UP_S * 0.75);
    }

    const outAt = cardAt + CARD_HOLD_S;
    tl.to(card, { autoAlpha: 0, scale: reduce ? 1 : 0.96, duration: t(CARD_OUT_S), ease: "power2.in" }, outAt);
    tl.to(dimmed, { opacity: 1, duration: t(CARD_OUT_S), ease: "power2.out" }, outAt);

    // The eaten cells grow back column by column (all at once with reduced motion).
    const regrowAt = outAt + t(CARD_OUT_S);
    tl.call(() => setText(status, copy.regrow), [], regrowAt);
    for (const { el, x } of eaten) {
      tl.call(
        () => {
          el.removeAttribute("data-eaten");
          el.setAttribute("data-regrow", "");
        },
        [],
        regrowAt + t((x / Math.max(1, width - 1)) * REGROW_S),
      );
    }
    tl.call(finish, [], regrowAt + t(REGROW_S) + REGROW_HOLD_S);
  };

  // Back to the plain grid and caption, ready for another game.
  const finish = () => {
    for (const el of cells) {
      for (const name of ["data-s", "data-eaten", "data-bite", "data-regrow"]) el.removeAttribute(name);
    }
    gsap.set(card, { clearProps: "all" });
    gsap.set([grid, ...root.querySelectorAll<HTMLElement>("[data-month]")], { clearProps: "opacity" });
    drop();
    root.removeAttribute("data-phase");
    status.textContent = "";
    live.textContent = "";
    // Focus goes back to what started the game, unless the visitor has moved it somewhere else on purpose.
    const focused = document.activeElement;
    const back = opener.isConnected && opener.getClientRects().length > 0 ? opener : trigger;
    if (!focused || focused === document.body || root.contains(focused)) back.focus({ preventScroll: true });
    running = false;
  };

  // The intro card above the lifted grid, with the snake waiting on today's square.
  root.setAttribute("data-phase", "intro");
  const drop = lift(root, [intro, stage, pad]);
  const record = readBest();
  setText(introTitle, fill(copy.title, { s: durationS }));
  setText(introBest, record > 0 ? fill(copy.best, { n: formatCount(record) }) : "");
  gsap.set(intro, { visibility: "visible" });
  gsap.fromTo(
    intro,
    { opacity: 0, y: t(14), scale: reduce ? 1 : 0.97 },
    { opacity: 1, y: 0, scale: 1, duration: t(INTRO_IN_S), delay: t(INTRO_DELAY_S), ease: "back.out(1.4)" },
  );
  startButton.focus({ preventScroll: true });

  window.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisibility);
  scrim.addEventListener("click", onScrim);
  startButton.addEventListener("click", onStart);
  cancelButton.addEventListener("click", cancel);
  observer.observe(grid);
  draw();
  showStatus();
}
