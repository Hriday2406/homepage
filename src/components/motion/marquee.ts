// The ticker's bands. CSS runs them until this takes over (.marquee in globals.css, also
// what you see without JavaScript); from then on each band is moved here, frame by frame.
// Scrolling speeds the bands up and turns them to run the way you're scrolling, and a band
// eases to a stop while the pointer rests on it. data-marquee="-1" runs a band the opposite
// way to the scroll, so the two in the X cross.
//
// The speed is one signed velocity that eases towards its target, so turning round passes
// smoothly through a stop instead of flipping from full speed one way to full speed the
// other in a single frame.

import { gsap } from "@/lib/gsap";

/** How quickly the velocity catches up with its target, per second. */
const RESPONSE = 5;
/** Scroll steps smaller than this (px per frame) don't count as turning round; smooth scrolling wobbles that much as it settles. */
const TURN_THRESHOLD = 0.5;

function band(track: HTMLElement): (() => void) | undefined {
  const host = track.parentElement;
  const css = track.getAnimations()[0];
  if (!host || !css) return;
  const sign = Number(track.dataset.marquee) || 1;

  // Take over from the CSS animation where it is, so nothing jumps.
  const style = getComputedStyle(track);
  const seconds = parseFloat(style.animationDuration) || 40;
  let x = style.transform === "none" ? 0 : new DOMMatrix(style.transform).m41;
  track.style.animation = "none";

  // The track holds three identical copies; moving by one copy's width looks like no move at all.
  let copy = track.scrollWidth / 3;
  const resize = new ResizeObserver(() => (copy = track.scrollWidth / 3));
  resize.observe(track);

  let direction = 1;
  let velocity = sign; // in normal speeds: 1 is the CSS animation's pace, leftwards
  let hover = 1;
  let hoverTarget = 1;
  let lastY = window.scrollY;
  let frame = 0;
  let last = 0;

  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    const dy = window.scrollY - lastY;
    lastY = window.scrollY;
    if (Math.abs(dy) > TURN_THRESHOLD) direction = Math.sign(dy);
    // Up to about 7x its normal speed during a fast scroll.
    const boost = 1 + Math.min(Math.abs(dy) * 0.3, 6);
    const ease = 1 - Math.exp(-RESPONSE * dt);
    hover += (hoverTarget - hover) * ease;
    velocity += (sign * direction * boost * hover - velocity) * ease;

    x -= (velocity * copy * dt) / seconds;
    x = (((x % copy) - copy) % copy) || 0; // keep it within one copy, always <= 0
    track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    frame = requestAnimationFrame(tick);
  };
  const start = () => {
    if (frame) return;
    lastY = window.scrollY;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  // Only work while it's on screen.
  const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
  io.observe(host);

  const rest = () => (hoverTarget = 0);
  const run = () => (hoverTarget = 1);
  host.addEventListener("pointerenter", rest);
  host.addEventListener("pointerleave", run);

  return () => {
    io.disconnect();
    resize.disconnect();
    stop();
    host.removeEventListener("pointerenter", rest);
    host.removeEventListener("pointerleave", run);
    track.style.animation = "";
    track.style.transform = "";
  };
}

export function marquee() {
  const cleanups = gsap.utils
    .toArray<HTMLElement>("[data-marquee]")
    .map(band)
    .filter((fn) => fn !== undefined);
  return () => cleanups.forEach((fn) => fn());
}
