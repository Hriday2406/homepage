// The section background graphics that move with the scroll (Backdrop in ui.tsx):
// - data-parallax="0.15": drifts against the scroll by that share of the distance scrolled,
//   so it seems to move more slowly than the page
// - data-ruler: the Work section's month ruler fills as you read it, and each tick
//   (data-tick) lights up as the fill passes it
// - data-spin="60": turns that many degrees while its section crosses the screen
// - data-rings: its circles draw themselves in once, from the inside out
// With reduced motion none of this runs, and every graphic simply sits still.

import { gsap } from "@/lib/gsap";

const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector);
const sectionOf = (el: HTMLElement) => el.closest<HTMLElement>("section, footer") ?? el;

export function backdrops() {
  all("[data-parallax]").forEach((el) => {
    const share = Number(el.dataset.parallax) || 0.15;
    const trigger = sectionOf(el);
    // Half the drift either side of where it rests, so it's in place halfway through.
    const drift = () => (share * (trigger.offsetHeight + window.innerHeight)) / 2;
    gsap.fromTo(
      el,
      { y: () => -drift() },
      {
        y: () => drift(),
        ease: "none",
        scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      },
    );
  });

  all("[data-ruler]").forEach((el) => {
    const fill = el.querySelector<HTMLElement>("[data-ruler-fill]");
    const ticks = Array.from(el.querySelectorAll<HTMLElement>("[data-tick]"));
    if (!fill) return;
    const last = Math.max(1, ticks.length - 1);
    gsap.fromTo(
      fill,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: sectionOf(el),
          start: "top center",
          end: "bottom center",
          scrub: true,
          onUpdate: ({ progress }) => ticks.forEach((tick, i) => tick.toggleAttribute("data-on", progress >= i / last - 0.001)),
        },
      },
    );
  });

  all("[data-spin]").forEach((el) => {
    gsap.fromTo(
      el,
      { rotation: 0 },
      {
        rotation: Number(el.dataset.spin) || 60,
        ease: "none",
        scrollTrigger: { trigger: sectionOf(el), start: "top bottom", end: "bottom top", scrub: true },
      },
    );
  });

  all("[data-rings]").forEach((el) => {
    gsap.from(el.querySelectorAll("circle"), {
      strokeDashoffset: 1,
      duration: 1.6,
      ease: "expo.out",
      stagger: 0.12,
      scrollTrigger: { trigger: sectionOf(el), start: "top 70%", once: true },
    });
  });
}
