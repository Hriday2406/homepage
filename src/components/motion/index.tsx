"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, reducedMotion, ScrollTrigger, setLenis } from "@/lib/gsap";
import { hero } from "./hero";
import { counters, curves, grids, headings, lines, reveals, timeline, words } from "./scroll";
import { fills, magnetic } from "./pointer";
import { marquee } from "./marquee";

/**
 * Smooth scrolling plus every scroll and pointer effect that's switched on by a
 * data attribute in the markup:
 * - data-split   : heading letters rise into place from inside their words
 * - data-words   : a paragraph lights up word by word as you scroll
 * - data-reveal  : fades and rises into view; data-stagger does it for each child
 * - data-line    : an accent rule draws in
 * - data-draw    : a vertical line draws itself as you scroll
 * - data-curve   : a section's bulging bottom edge flattens as you scroll
 * - data-count   : a number counts up
 * - data-contrib : the contributions grid fills in, in a wave that ends on today
 * - data-tl-*    : timeline entries (card, connector, dot, year)
 * - data-marquee : the ticker bands' speed and direction ("-1" runs against the scroll)
 * - data-magnetic: leans towards the pointer
 * - .btn-fill    : colour floods in from where the pointer entered
 * - data-hero    : the hero (pinning, spotlight, name effects)
 * The custom cursor, menu, project list and snake game run their own effects.
 * Nothing here runs when the visitor asks for reduced motion.
 */
type Cleanup = () => void;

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
    const ctx = gsap.context(() => run([hero, headings, words, reveals, lines, curves, counters, grids, timeline, marquee]));
    run([magnetic, fills]);

    // Fonts and images change heights, so measure the triggers again once they're in.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
      cleanups.forEach((fn) => fn());
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
