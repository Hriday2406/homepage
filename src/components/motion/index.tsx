"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, reducedMotion, ScrollTrigger, setLenis, type Cleanup } from "@/lib/gsap";
import { hero } from "./hero";
import { counters, curves, grids, headings, lines, reveals, timeline, words } from "./scroll";
import { fills, magnetic } from "./pointer";
import { marquee } from "./marquee";
import { backdrops } from "./backdrops";

/**
 * A setup that works element by element is a generator. A bare `yield` after each element
 * marks a point where the work can pause; a function it yields (or returns) is a cleanup,
 * kept to run when Motion goes away. A setup with little to do is a plain function that
 * returns its cleanup, if it has one.
 */
type Steps = Generator<Cleanup | void, Cleanup | void>;
type Setup = () => Steps | Cleanup | void;

/**
 * How long, in ms, the setups may run before the browser gets a turn. Each element's setup
 * reads the layout just after the one before changed it, so the browser lays the page out
 * again every time; run back to back, that came to one task of about a quarter of a second
 * on a phone (PageSpeed, Dec 2026), with nothing tappable meanwhile.
 */
const SLICE_MS = 8;

/** Hands the main thread back to the browser for a moment. */
function pause() {
  const scheduler = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  return scheduler?.yield ? scheduler.yield() : new Promise<void>((resolve) => setTimeout(resolve));
}

/**
 * Runs the setups in order, one step at a time, each step inside the context, with a
 * pause whenever a slice has run SLICE_MS. Stops at the next pause once `stopped` says so.
 */
async function setUp(setups: Setup[], ctx: gsap.Context, keep: (cleanup: Cleanup | void) => void, stopped: () => boolean) {
  let since = performance.now();
  for (const setup of setups) {
    let steps: Steps | undefined;
    let done = false;
    while (!done) {
      if (performance.now() - since > SLICE_MS) {
        await pause();
        if (stopped()) return;
        since = performance.now();
      }
      ctx.add(() => {
        if (!steps) {
          const out = setup();
          if (typeof out !== "object") {
            keep(out);
            done = true;
            return;
          }
          steps = out;
        }
        const step = steps.next();
        keep(step.value);
        done = step.done === true;
      });
    }
  }
}

/**
 * Smooth scrolling plus every scroll and pointer effect that's switched on by a
 * data attribute in the markup:
 * - data-split   : heading letters rise into place from inside their words
 * - data-words   : a paragraph lights up word by word as you scroll
 * - data-reveal  : fades and rises into view; data-stagger does it for each child
 * - data-line    : an accent rule draws in
 * - data-draw    : a vertical line draws itself as you scroll
 * - data-curve   : a section's bulging bottom edge (and the line along it) flattens part way as you scroll
 * - data-count   : a number counts up
 * - data-contrib : the contributions grid fills in, in a wave that ends on today
 * - data-tl-*    : timeline entries (card, connector, dot, year)
 * - data-marquee : the ticker bands' speed and direction ("-1" runs against the scroll)
 * - data-parallax, data-ruler, data-spin, data-rings: the section background graphics
 *   (backdrops.ts)
 * - data-magnetic: leans towards the pointer
 * - .btn-fill    : colour floods in from where the pointer entered
 * - data-hero    : the hero (pinning, spotlight, name effects)
 * The custom cursor, menu, project list and snake game run their own effects.
 * Nothing here runs when the visitor asks for reduced motion.
 */
export function Motion() {
  useEffect(() => {
    if (reducedMotion()) return;

    const lenis = new Lenis({ anchors: true, lerp: 0.1 });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const cleanups: Cleanup[] = [];
    const keep = (cleanup: Cleanup | void) => {
      if (cleanup) cleanups.push(cleanup);
    };
    let stopped = false;
    // Tweens, ScrollTriggers and SplitTexts made inside the context are undone with it.
    // timeline goes last of everything that makes a ScrollTrigger. Its rows are timelines, whose
    // triggers wait a moment before measuring themselves; a trigger made after them in this
    // same pass measures them early instead, and if the page loaded scrolled past a row, that
    // row's once-only trigger removes itself mid-measure and ScrollTrigger throws ("reading
    // 'end'"). marquee makes none, so it can follow.
    const ctx = gsap.context(() => {});
    void setUp([hero, headings, words, reveals, lines, curves, counters, grids, backdrops, timeline, marquee], ctx, keep, () => stopped);
    keep(magnetic());
    keep(fills());

    // Fonts change heights, so measure the triggers again once they're in. ScrollTrigger
    // measures them again by itself at window load, after the images, so that isn't repeated
    // here: every refresh measures every trigger, and on a phone that's a long pause.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      stopped = true;
      ctx.revert();
      cleanups.forEach((fn) => fn());
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
