// Game mode around the grid, from the intro card to the end of a game. data-playing on the
// grid's root dims the page under a scrim and lifts the grid above it (globals.css, where its
// strength and timing are tuned). Here: the page stops scrolling, and is first scrolled so
// the grid, with the intro card above it and the touch pad below it, sits mid-screen.

import { getLenis, reducedMotion } from "@/lib/gsap";

/** Space kept clear at the top and bottom of the screen, in px. */
const EDGE_PX = 16;
/** How long the scroll into place takes, in seconds. */
const SCROLL_S = 0.8;

/**
 * Lifts the grid and scrolls `parts` (the pieces to fit on screen; ones not displayed are
 * skipped) into view. Returns what puts the page back.
 */
export function lift(root: HTMLElement, parts: HTMLElement[]) {
  root.setAttribute("data-playing", "");
  getLenis()?.stop();

  // Measured after data-playing, which displays the pad on touch screens.
  const boxes = parts.filter((el) => el.getClientRects().length > 0).map((el) => el.getBoundingClientRect());
  const top = Math.min(...boxes.map((b) => b.top));
  const bottom = Math.max(...boxes.map((b) => b.bottom));
  const view = window.innerHeight;
  // Centred when it all fits; otherwise the bottom (the grid and the pad) stays in view and
  // the top of the intro card goes off the screen.
  const shift = bottom - top + EDGE_PX * 2 <= view ? (top + bottom - view) / 2 : bottom + EDGE_PX - view;
  const y = window.scrollY + shift;
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(y, { force: true, duration: SCROLL_S, immediate: reducedMotion() });
  else window.scrollTo({ top: y, behavior: reducedMotion() ? "auto" : "smooth" });

  return () => {
    root.removeAttribute("data-playing");
    getLenis()?.start();
  };
}
