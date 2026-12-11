// Scroll-driven reveals, switched on by data attributes in the markup.

import { finePointer, gsap, SplitText } from "@/lib/gsap";
import { curvePath } from "@/components/ui";

const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector);

/**
 * data-split: a heading's letters come up into place from just below their word, which
 * clips them on the way (.split-word in globals.css).
 */
export function headings() {
  all("[data-split]").forEach((el) => {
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
  });

  // data-line: the short accent rule under a heading wipes in from the left.
  all("[data-line]").forEach((el) => {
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
  });
}

/** data-words: a paragraph brightens word by word as it scrolls up the screen. */
export function words() {
  all("[data-words]").forEach((el) => {
    const split = SplitText.create(el, { type: "words", tag: "span", aria: "none" });
    gsap.fromTo(
      split.words,
      { opacity: 0.2 },
      {
        opacity: 1,
        ease: "none",
        stagger: 0.04,
        scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 55%", scrub: true },
      },
    );
  });
}

/** data-reveal: fades and rises into view. data-stagger: its children do, one after another. */
export function reveals() {
  const rise = finePointer() ? 32 : 20;
  all("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      y: rise,
      autoAlpha: 0,
      duration: 1,
      ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });

  all("[data-stagger]").forEach((el) => {
    gsap.from(el.children, {
      y: rise * 0.75,
      autoAlpha: 0,
      duration: 0.9,
      ease: "expo.out",
      stagger: 0.06,
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });
}

/**
 * data-draw: a vertical line that draws itself as you scroll. It's unmasked with
 * clip-path rather than scaled, so ScrollTrigger measures the line's real size.
 */
export function lines() {
  all("[data-draw]").forEach((el) => {
    gsap.fromTo(
      el,
      { clipPath: "inset(0% 0% 100% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 75%", end: "bottom 65%", scrub: true },
      },
    );
  });
}

/**
 * data-curve: the bulge at the bottom of a section (<Curve>, an SVG path) shrinks to a
 * straight edge as it scrolls past.
 */
export function curves() {
  const paths = gsap.utils.toArray<SVGPathElement>("path[data-curve]");
  paths.forEach((path) => {
    const depth = { v: 100 };
    gsap.to(depth, {
      v: 0,
      ease: "none",
      scrollTrigger: { trigger: path.closest("svg"), start: "top bottom", end: "bottom top", scrub: true },
      onUpdate: () => path.setAttribute("d", curvePath(depth.v)),
    });
  });
  return () => paths.forEach((path) => path.setAttribute("d", curvePath(100)));
}

/** data-count="10": the number counts up from zero the first time it's seen. */
export function counters() {
  const els = all("[data-count]");
  els.forEach((el) => {
    const end = Number(el.dataset.count);
    if (!Number.isFinite(end)) return;
    const n = { v: 0 };
    el.textContent = "0";
    gsap.to(n, {
      v: end,
      duration: 1.6,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => {
        el.textContent = String(Math.round(n.v));
      },
    });
  });
  return () =>
    els.forEach((el) => {
      el.textContent = el.dataset.count ?? el.textContent;
    });
}

/**
 * The timeline: each entry's card slides in from its side, its connector draws
 * out from the line and its dot pops in.
 */
export function timeline() {
  const wide = window.matchMedia("(min-width: 1024px)").matches;
  all("[data-tl-row]").forEach((row) => {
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
  });
}
