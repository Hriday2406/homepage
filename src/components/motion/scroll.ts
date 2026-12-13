// Scroll-driven reveals, switched on by data attributes in the markup. Each setup yields
// after every element it sets up, so Motion can spread the work out (Setup in index.tsx).

import { all, finePointer, gsap, ScrollTrigger, SplitText } from "@/lib/gsap";
import { curvePath, edgePath } from "@/components/ui";

/**
 * data-split: a heading's letters come up into place from just below their word, which
 * clips them on the way (.split-word in globals.css).
 */
export function* headings() {
  for (const el of all("[data-split]")) {
    const split = SplitText.create(el, { type: "words,chars", tag: "span", wordsClass: "split-word" });
    gsap.from(split.chars, {
      yPercent: 130,
      duration: 1,
      ease: "expo.out",
      stagger: 0.018,
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
      // Back to plain text once it has landed, so kerning and the clipping are gone.
      onComplete: () => split.revert(),
    });
    yield;
  }

  // data-line: the short accent rule under a heading wipes in from the left.
  for (const el of all("[data-line]")) {
    gsap.fromTo(
      el,
      { clipPath: "inset(0% 100% 0% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.1,
        ease: "expo.inOut",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      },
    );
    yield;
  }
}

/**
 * When a word-by-word text starts lighting (its top this far down the screen) and when it's
 * all lit (its bottom this far down). The further apart, the more scrolling it takes, so the
 * slower the wave moves.
 */
const WORDS_START = "top 85%";
const WORDS_END = "bottom 55%";

/**
 * data-words: a paragraph lights up word by word as it scrolls up the screen, with an accent
 * wave at the edge of what's been read. This runs each word's --lit from 0 to 1; CSS turns
 * that into its opacity and colour (.lit-word in globals.css), never dimmer than contrast
 * guidelines allow.
 *
 * Paragraphs that share a parent (About's) light as one text, from the first one's top to the
 * last one's bottom, so a single wave runs through them in turn. Lit separately, their ranges
 * overlapped and each had a wave going at once.
 */
export function* words() {
  const groups = new Map<Element, HTMLElement[]>();
  for (const el of all("[data-words]")) {
    const parent = el.parentElement ?? el;
    groups.set(parent, [...(groups.get(parent) ?? []), el]);
  }
  for (const paragraphs of groups.values()) {
    const words = paragraphs.flatMap(
      (el) => SplitText.create(el, { type: "words", tag: "span", aria: "none", wordsClass: "lit-word" }).words,
    );
    gsap.fromTo(
      words,
      { "--lit": 0 },
      {
        "--lit": 1,
        ease: "none",
        stagger: 0.04,
        scrollTrigger: { trigger: paragraphs[0], start: WORDS_START, endTrigger: paragraphs.at(-1), end: WORDS_END, scrub: true },
      },
    );
    yield;
  }
}

/** data-reveal: fades and rises into view. data-stagger: its children do, one after another. */
export function* reveals() {
  const rise = finePointer() ? 32 : 20;
  for (const el of all("[data-reveal]")) {
    gsap.from(el, {
      y: rise,
      autoAlpha: 0,
      duration: 1,
      ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
    yield;
  }

  for (const el of all("[data-stagger]")) {
    gsap.from(el.children, {
      y: rise * 0.75,
      autoAlpha: 0,
      duration: 0.9,
      ease: "expo.out",
      stagger: 0.06,
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
    yield;
  }
}

/**
 * data-draw: a vertical line that draws itself as you scroll. It's unmasked with
 * clip-path rather than scaled, so ScrollTrigger measures the line's real size.
 */
export function* lines() {
  for (const el of all("[data-draw]")) {
    gsap.fromTo(
      el,
      { clipPath: "inset(0% 0% 100% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 75%", end: "bottom 65%", scrub: true },
      },
    );
    yield;
  }
}

/**
 * data-curve: the bulge at the bottom of a section (<Curve>, an SVG path) shrinks to a
 * straight edge as it scrolls past.
 */
export function* curves() {
  const paths = all<SVGPathElement>("path[data-curve]");
  // How far it flattens, as a share of its full depth: it stays visibly curved throughout.
  const FLATTEST = 40;
  const draw = (path: SVGPathElement, depth: number) => {
    path.setAttribute("d", curvePath(depth));
    path.parentElement?.querySelector("[data-curve-edge]")?.setAttribute("d", edgePath(depth));
  };
  yield () => paths.forEach((path) => draw(path, 100));
  for (const path of paths) {
    const depth = { v: 100 };
    gsap.to(depth, {
      v: FLATTEST,
      ease: "none",
      scrollTrigger: { trigger: path.closest("svg"), start: "top bottom", end: "bottom top", scrub: true },
      onUpdate: () => draw(path, depth.v),
    });
    yield;
  }
}

/** A number with commas and decimals allowed, and anything before or after it: "~2,300", "10+", "4.5". */
const COUNT = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(\D*)$/;

/**
 * data-count="~2,300": the number counts up from zero the first time it's seen, with thousands
 * separators and as many decimal places as it was written with. Text around it ("~", "+")
 * stays put. A value with no number in it, or more than one, is left as it is.
 */
export function* counters() {
  const els = all("[data-count]");
  const texts = els.map((el) => el.textContent);
  yield () =>
    els.forEach((el, i) => {
      el.textContent = texts[i];
    });
  for (const el of els) {
    const match = COUNT.exec(el.dataset.count ?? "");
    if (!match) continue;
    const [, before, digits, after] = match;
    const end = Number(digits.replaceAll(",", ""));
    const places = digits.split(".")[1]?.length ?? 0;
    const show = (v: number) =>
      before + v.toLocaleString("en-US", { minimumFractionDigits: places, maximumFractionDigits: places }) + after;
    const n = { v: 0 };
    el.textContent = show(0);
    gsap.to(n, {
      v: end,
      duration: 1.6,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => {
        el.textContent = show(n.v);
      },
    });
    yield;
  }
}

/** How long the contributions grid's wave takes to cross from the first square to today's, in seconds. */
const GRID_WAVE_S = 1.1;

/**
 * The contributions grid (data-contrib) fills in once it's in view: its squares pop up as
 * empty cells in a diagonal wave from the top left, each taking its colour a moment later, so
 * the year fills in. The wave ends on today's square, then the hint under it fades in. CSS
 * does the animating (globals.css): this holds the grid back with data-hidden, gives each
 * square and month label its delay (--d), and lets go with data-revealing.
 */
export function* grids() {
  const roots = all("[data-contrib]");
  yield () =>
    roots.forEach((root) => {
      root.removeAttribute("data-hidden");
      root.removeAttribute("data-revealing");
    });
  for (const root of roots) {
    root.setAttribute("data-hidden", "");
    ScrollTrigger.create({
      trigger: root.querySelector("[data-grid]"),
      start: "top 88%",
      once: true,
      onEnter: () => {
        // Only the columns on screen count, so the wave starts at the left edge on narrow screens too.
        const weeks = [...root.querySelectorAll<HTMLElement>("[data-week]")];
        const first = weeks.findIndex((w) => w.getClientRects().length > 0);
        const span = weeks.length - first + 6; // the longest diagonal, in squares
        const delay = (x: number, y: number) => `${(Math.max(0, x - first + y) / span) * GRID_WAVE_S}s`;
        weeks.forEach((week, x) =>
          Array.from(week.children as HTMLCollectionOf<HTMLElement>).forEach((cell, y) => cell.style.setProperty("--d", delay(x, y))),
        );
        root.querySelectorAll<HTMLElement>("[data-month]").forEach((label) => {
          const x = Array.prototype.indexOf.call(label.parentElement?.parentElement?.children ?? [], label.parentElement);
          label.style.setProperty("--d", delay(x, 0));
        });
        root.querySelector<HTMLElement>("[data-contrib-hint]")?.style.setProperty("--d", `${GRID_WAVE_S + 0.3}s`);

        root.setAttribute("data-revealing", "");
        root.removeAttribute("data-hidden");
        // Then the transitions come off, so the game's changes to the squares are instant.
        gsap.delayedCall(GRID_WAVE_S + 1.2, () => root.removeAttribute("data-revealing"));
      },
    });
    yield;
  }
}

/**
 * The timeline: each entry's card slides in from its side, its connector draws
 * out from the line and its dot pops in.
 */
export function* timeline() {
  const wide = window.matchMedia("(min-width: 1024px)").matches;
  for (const row of all("[data-tl-row]")) {
    // Cards come in from their own side on desktop; on phones they all sit right of
    // the line, so they come in from the line rather than from off the screen.
    const side = wide ? (row.dataset.side === "left" ? -1 : 1) : -0.6;
    const part = (name: string) => row.querySelector<HTMLElement>(`[data-tl-${name}]`);
    const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 87%", once: true } });
    const card = part("card");
    const connector = part("connector");
    const dot = part("dot");
    const year = part("year");
    if (card) tl.from(card, { x: side * 42, y: 18, autoAlpha: 0, duration: 0.8, ease: "power4.out" }, 0);
    if (connector) tl.from(connector, { scaleX: 0, duration: 0.55, ease: "power3.out" }, 0.1);
    if (dot) tl.from(dot, { scale: 0, duration: 0.45, ease: "back.out(2.5)" }, 0.18);
    if (year) tl.from(year, { autoAlpha: 0, y: 8, duration: 0.5, ease: "power3.out" }, 0.25);
    yield;
  }
}
