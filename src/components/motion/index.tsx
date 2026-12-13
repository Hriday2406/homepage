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
    const run = (setups: (() => Cleanup | void)[]) =>
      setups.forEach((setup) => {
        const cleanup = setup();
        if (cleanup) cleanups.push(cleanup);
      });
    // Tweens, ScrollTriggers and SplitTexts made inside the context are undone with it.
    // timeline goes last of everything that makes a ScrollTrigger. Its rows are timelines, whose
    // triggers wait a moment before measuring themselves; a trigger made after them in this
    // same pass measures them early instead, and if the page loaded scrolled past a row, that
    // row's once-only trigger removes itself mid-measure and ScrollTrigger throws ("reading
    // 'end'"). marquee makes none, so it can follow.
    const ctx = gsap.context(() => run([hero, headings, words, reveals, lines, curves, counters, grids, backdrops, timeline, marquee]));
    run([magnetic, fills]);

    // Fonts change heights, so measure the triggers again once they're in. ScrollTrigger
    // measures them again by itself at window load, after the images, so that isn't repeated
    // here: every refresh measures every trigger, and on a phone that's a long pause.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      ctx.revert();
      cleanups.forEach((fn) => fn());
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
