"use client";

// The custom cursor. A small dot sits exactly on the pointer and a ring follows it on a
// spring. Over anything clickable the ring opens up and tints; over an element with
// data-cursor="Word" it opens further and shows the word, and over one with
// data-cursor-hide it fades out, leaving that element's own hover state. Sizes and colours are CSS
// transitions keyed off data-state (globals.css, .cursor), so they never fight the
// position updates. Only for a mouse or trackpad, and never with reduced motion.

import { useEffect, useRef } from "react";
import { finePointer, reducedMotion } from "@/lib/gsap";
import { advance, frameLoop, place, spring } from "@/lib/spring";

const CLICKABLE = "a[href], button, [data-cursor], [role='button'], summary, label";

/** The ring waits this long before closing, so gliding between neighbouring links doesn't make it pulse. */
const CLOSE_DELAY_MS = 120;

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    const label = root?.querySelector<HTMLElement>(".cursor-label");
    if (!root || !label || !finePointer() || reducedMotion()) return;

    // A manual popover lives in the top layer, so the cursor also shows above the open
    // menu (a modal <dialog>). The menu fires "toplayer" as it opens; showing the popover
    // again puts it back on top.
    const canPop = "showPopover" in root;
    const toTop = () => {
      if (!canPop) return;
      try {
        if (root.matches(":popover-open")) root.hidePopover();
        root.showPopover();
      } catch {
        // No popovers here: the cursor still works everywhere except over the menu.
      }
    };
    root.hidden = false;
    if (canPop) root.setAttribute("popover", "manual");
    toTop();
    window.addEventListener("toplayer", toTop);
    document.documentElement.classList.add("has-cursor");

    const ringX = spring(0, 320, 32);
    const ringY = spring(0, 320, 32);
    const pointer = { x: 0, y: 0, seen: false, inside: false };

    const loop = frameLoop((dt) => {
      const movingX = advance(ringX, dt);
      const movingY = advance(ringY, dt);
      root.style.setProperty("--rx", `${ringX.value}px`);
      root.style.setProperty("--ry", `${ringY.value}px`);
      return movingX || movingY;
    });

    const setInside = (inside: boolean) => {
      if (inside === pointer.inside) return;
      pointer.inside = inside;
      root.toggleAttribute("data-visible", inside);
    };

    let current: HTMLElement | null = null;
    let closeTimer = 0;
    const aimAt = (el: HTMLElement | null) => {
      window.clearTimeout(closeTimer);
      if (el === current) return;
      if (!el) {
        closeTimer = window.setTimeout(() => {
          current = null;
          root.dataset.state = "idle";
        }, CLOSE_DELAY_MS);
        return;
      }
      current = el;
      // data-cursor-hide: the element shows its own hover state (the menu buttons), so the cursor steps aside.
      if (el.hasAttribute("data-cursor-hide")) {
        root.dataset.state = "hidden";
        return;
      }
      const word = el.dataset.cursor;
      if (word) label.textContent = word;
      root.dataset.state = word ? "label" : "hover";
    };
    const clickableAt = (node: EventTarget | null) => (node instanceof Element ? node.closest<HTMLElement>(CLICKABLE) : null);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      root.style.setProperty("--px", `${pointer.x}px`);
      root.style.setProperty("--py", `${pointer.y}px`);
      if (!pointer.seen) {
        // Start the ring on the pointer rather than flying in from the corner.
        pointer.seen = true;
        place(ringX, pointer.x);
        place(ringY, pointer.y);
      }
      ringX.target = pointer.x;
      ringY.target = pointer.y;
      loop.wake();
      setInside(true);
    };
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "touch") aimAt(clickableAt(e.target));
    };
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) setInside(false); // left the window
    };
    // Scrolling slides the page under a still pointer, so look again at what's under it.
    let queued = false;
    const onScroll = () => {
      if (queued || !pointer.seen) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        aimAt(clickableAt(document.elementFromPoint(pointer.x, pointer.y)));
      });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      loop.stop();
      window.clearTimeout(closeTimer);
      window.removeEventListener("toplayer", toTop);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.classList.remove("has-cursor");
      if (canPop && root.matches(":popover-open")) root.hidePopover();
      root.removeAttribute("popover");
      root.removeAttribute("data-visible");
      root.dataset.state = "idle";
      root.hidden = true;
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" hidden data-state="idle" className="cursor">
      <div className="cursor-ring">
        <span className="cursor-label" />
      </div>
      <div className="cursor-dot" />
    </div>
  );
}
