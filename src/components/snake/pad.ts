// The touch pad under the grid during a game (controls.tsx draws it): four direction keys
// and a stop key. A key acts the moment it's pressed, not when it's let go, and a thumb
// rolled from one key onto the next presses that one too, as on a real pad.

import type { Dir } from "./game";

export type PadKey = Dir | "stop";

/** Listens to the pad's keys and returns what stops listening. */
export function bindPad(pad: HTMLElement, press: (key: PadKey) => void) {
  const held = new Set<number>();
  const keys = [...pad.querySelectorAll<HTMLElement>("[data-key]")];
  const keyOf = (e: Event) => (e.target instanceof Element ? e.target.closest<HTMLElement>("[data-key]") : null);
  const down = (key: HTMLElement) => {
    key.setAttribute("data-down", "");
    press(key.dataset.key as PadKey);
  };

  const onDown = (e: PointerEvent) => {
    const key = keyOf(e);
    if (!key) return;
    // No focus, no text selection, no mouse events made up from the touch.
    e.preventDefault();
    held.add(e.pointerId);
    // A touch otherwise stays with the key it started on, and the keys it slides onto never hear it.
    if (key.hasPointerCapture(e.pointerId)) key.releasePointerCapture(e.pointerId);
    down(key);
  };
  // Sliding onto another key while still pressing. A touch reports the key it lands on just
  // before it's held, and pointerdown has that one, so it isn't pressed twice.
  const onOver = (e: PointerEvent) => {
    const key = keyOf(e);
    if (key && held.has(e.pointerId)) down(key);
  };
  const onOut = (e: PointerEvent) => keyOf(e)?.removeAttribute("data-down");
  const onEnd = (e: PointerEvent) => {
    held.delete(e.pointerId);
    if (held.size === 0) keys.forEach((key) => key.removeAttribute("data-down"));
  };
  // A click with no pointer behind it: a keyboard or switch pressing the key.
  const onClick = (e: MouseEvent) => {
    const key = keyOf(e);
    if (key && e.detail === 0) press(key.dataset.key as PadKey);
  };
  // A long press would otherwise open the browser's menu.
  const onMenu = (e: Event) => e.preventDefault();

  pad.addEventListener("pointerdown", onDown);
  pad.addEventListener("pointerover", onOver);
  pad.addEventListener("pointerout", onOut);
  pad.addEventListener("click", onClick);
  pad.addEventListener("contextmenu", onMenu);
  // On the window: the finger may be lifted anywhere.
  window.addEventListener("pointerup", onEnd);
  window.addEventListener("pointercancel", onEnd);

  return () => {
    pad.removeEventListener("pointerdown", onDown);
    pad.removeEventListener("pointerover", onOver);
    pad.removeEventListener("pointerout", onOut);
    pad.removeEventListener("click", onClick);
    pad.removeEventListener("contextmenu", onMenu);
    window.removeEventListener("pointerup", onEnd);
    window.removeEventListener("pointercancel", onEnd);
    keys.forEach((key) => key.removeAttribute("data-down"));
  };
}
