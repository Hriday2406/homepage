// Shared motion setup: GSAP with its plugins, and the smooth-scroll instance.

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import type Lenis from "lenis";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

/** Every element on the page that matches a selector, as an array. */
export const all = <T extends Element = HTMLElement>(selector: string) => gsap.utils.toArray<T>(selector);

/** Undoes what a motion setup did. */
export type Cleanup = () => void;

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A mouse or trackpad, as opposed to touch: the cursor, magnetic pull, hover previews and the snake game need one. */
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";
export const finePointer = () => window.matchMedia(FINE_POINTER).matches;

// The Lenis instance, when smooth scrolling is on. Motion sets it.
let lenis: Lenis | null = null;
export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};
export const getLenis = () => lenis;

/** Scroll to a section, smoothly when motion is allowed. */
export function scrollToHash(hash: string) {
  const target = document.querySelector<HTMLElement>(hash);
  if (!target) return;
  if (lenis) {
    lenis.start();
    lenis.scrollTo(target, { force: true });
  } else {
    target.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
  }
}
