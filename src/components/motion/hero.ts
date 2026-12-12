// Hero motion: pinning it while About slides over, the header sliding away, the
// pointer spotlight and the serif surname's reactive weight.

import { finePointer, gsap, ScrollTrigger } from "@/lib/gsap";

type Cleanup = () => void;

export function hero(): Cleanup | undefined {
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  const inner = hero?.querySelector<HTMLElement>("[data-hero-inner]");
  const next = document.getElementById("about");
  if (!hero || !inner || !next) return;
  const cleanups: Cleanup[] = [];
  let covered = false;

  // Pin the hero while About slides up over it. A hero taller than the screen is
  // pinned by its bottom edge, so all of it is seen first.
  const pin = () => {
    hero.style.top = `${Math.min(0, window.innerHeight - hero.offsetHeight)}px`;
  };
  hero.style.position = "sticky";
  pin();
  window.addEventListener("resize", pin);
  cleanups.push(() => {
    window.removeEventListener("resize", pin);
    hero.style.position = "";
    hero.style.top = "";
  });

  // Once About covers it, the hero stops sticking: none of it shows from there on, and a
  // stuck layer under the rest of the page makes Chrome draw everything above it as
  // separate layers, which on some Mac displays come out in slightly different shades
  // (hard-edged bands across the page). It sticks again on the way back up.
  const unstick = ScrollTrigger.create({
    trigger: next,
    start: "top top",
    onEnter: () => (hero.style.position = ""),
    onLeaveBack: () => (hero.style.position = "sticky"),
  });
  cleanups.push(() => unstick.kill());

  // As About slides up over it, the name and everything under it drift upwards and
  // fade out, slower than the page moves, so the hero seems to sit further back.
  const track = (self: ScrollTrigger) => {
    covered = self.progress > 0.9;
  };
  gsap.to(inner, {
    yPercent: -14,
    opacity: 0,
    ease: "none",
    scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true, onUpdate: track, onRefresh: track },
  });

  // The header slides away in the first few pixels of scroll; the floating menu button takes over.
  const header = hero.querySelector<HTMLElement>("[data-header]");
  if (header) gsap.to(header, { y: -120, ease: "none", scrollTrigger: { start: 0, end: 80, scrub: 0.5 } });

  if (!finePointer()) return () => cleanups.forEach((fn) => fn());

  // A soft accent glow sits under the pointer while it's over the hero; CSS fades it
  // in and out (.spotlight in globals.css).
  const spot = hero.querySelector<HTMLElement>("[data-spotlight]");
  if (spot) {
    const move = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      spot.style.setProperty("--x", `${e.clientX - r.left}px`);
      spot.style.setProperty("--y", `${e.clientY - r.top}px`);
      spot.toggleAttribute("data-lit", true);
    };
    const leave = () => spot.removeAttribute("data-lit");
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    cleanups.push(() => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      leave();
    });
  }

  const serif = gsap.utils.toArray<HTMLElement>(hero.querySelectorAll("[data-weight] .hero-char"));
  if (serif.length) cleanups.push(weightFollow(serif, () => covered));

  return () => cleanups.forEach((fn) => fn());
}

/**
 * The serif surname thickens under the pointer. Each letter's weight follows a bell
 * curve of its sideways distance from the pointer, fading out as the pointer moves
 * away from the line; a CSS transition eases every change (globals.css).
 */
function weightFollow(letters: HTMLElement[], paused: () => boolean): Cleanup {
  const LIGHT = 300;
  const HEAVY = window.innerWidth < 640 ? 520 : 660;
  const pointer = { x: 0, y: 0, on: false };
  let queued = 0;

  const write = () => {
    queued = 0;
    const spread = Math.max(70, window.innerWidth * 0.08);
    // Read every box first, then write every weight: one layout per frame.
    const boxes = letters.map((l) => l.getBoundingClientRect());
    letters.forEach((letter, i) => {
      let k = 0;
      if (pointer.on && !paused()) {
        const b = boxes[i];
        const dx = pointer.x - (b.left + b.width / 2);
        const dy = Math.max(0, Math.abs(pointer.y - (b.top + b.height / 2)) - b.height / 2);
        k = Math.exp(-(dx * dx) / (2 * spread * spread)) * Math.max(0, 1 - dy / 260);
      }
      letter.style.fontWeight = String(Math.round(LIGHT + (HEAVY - LIGHT) * k));
    });
  };
  const queue = () => {
    if (!queued) queued = requestAnimationFrame(write);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.on = true;
    queue();
  };
  const onLeave = () => {
    pointer.on = false;
    queue();
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);

  return () => {
    cancelAnimationFrame(queued);
    window.removeEventListener("pointermove", onMove);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    letters.forEach((l) => (l.style.fontWeight = ""));
  };
}
