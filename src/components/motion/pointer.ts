// Pointer effects: the magnetic pull and the colour flood on buttons.

import { finePointer, gsap } from "@/lib/gsap";
import { advance, frameLoop, spring } from "@/lib/spring";

type Cleanup = () => void;

function listen(el: HTMLElement, events: Record<string, (e: PointerEvent) => void>): Cleanup {
  const entries = Object.entries(events);
  entries.forEach(([type, fn]) => el.addEventListener(type, fn as EventListener));
  return () => entries.forEach(([type, fn]) => el.removeEventListener(type, fn as EventListener));
}

/**
 * data-magnetic: while the pointer is over the element, the element is pulled part of the
 * way towards it (the value, default 0.3), and when the pointer leaves it springs back,
 * overshooting a little. It moves with the CSS translate property, so it adds to any
 * transform the element already has.
 */
export function magnetic(): Cleanup | undefined {
  if (!finePointer()) return;
  const cleanups = gsap.utils.toArray<HTMLElement>("[data-magnetic]").map((el) => {
    const pull = Number(el.dataset.magnetic) || 0.3;
    const x = spring(0, 180, 13);
    const y = spring(0, 180, 13);
    const loop = frameLoop((dt) => {
      const movingX = advance(x, dt);
      const movingY = advance(y, dt);
      el.style.translate = `${x.value.toFixed(2)}px ${y.value.toFixed(2)}px`;
      return movingX || movingY;
    });
    const off = listen(el, {
      pointermove: (e) => {
        if (e.pointerType === "touch") return;
        // Where the element's centre is at rest: where it is now, less the pull.
        const r = el.getBoundingClientRect();
        x.target = (e.clientX - (r.left + r.width / 2 - x.value)) * pull;
        y.target = (e.clientY - (r.top + r.height / 2 - y.value)) * pull;
        loop.wake();
      },
      pointerleave: () => {
        x.target = 0;
        y.target = 0;
        loop.wake();
      },
    });
    return () => {
      off();
      loop.stop();
      el.style.translate = "";
    };
  });
  return () => cleanups.forEach((fn) => fn());
}

/** .btn-fill: start the colour flood where the pointer came in, and drain it where it left. */
export function fills(): Cleanup {
  const cleanups = gsap.utils.toArray<HTMLElement>(".btn-fill").map((el) => {
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--fx", `${e.clientX - r.left}px`);
      el.style.setProperty("--fy", `${e.clientY - r.top}px`);
    };
    return listen(el, { pointerenter: at, pointerleave: at });
  });
  return () => cleanups.forEach((fn) => fn());
}
