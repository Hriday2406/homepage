// The site's own motion primitive: values that chase a target on a damped spring,
// and a frame loop that only runs while something is still moving.

export type Spring = { value: number; velocity: number; target: number; stiffness: number; damping: number };

/**
 * A value on a spring. Stiffness pulls it towards the target, damping slows it down.
 * Damping under about 2 * sqrt(stiffness) lets it overshoot a little before settling.
 */
export const spring = (value = 0, stiffness = 260, damping = 30): Spring => ({
  value,
  velocity: 0,
  target: value,
  stiffness,
  damping,
});

/** Move a spring on by dt seconds. Returns false once it has come to rest on its target. */
export function advance(s: Spring, dt: number) {
  s.velocity += (s.stiffness * (s.target - s.value) - s.damping * s.velocity) * dt;
  s.value += s.velocity * dt;
  if (Math.abs(s.target - s.value) < 0.01 && Math.abs(s.velocity) < 0.01) {
    s.value = s.target;
    s.velocity = 0;
    return false;
  }
  return true;
}

/** Put a spring straight on a value, at rest. */
export function place(s: Spring, value: number) {
  s.value = s.target = value;
  s.velocity = 0;
}

/**
 * Calls frame(dt) on every animation frame for as long as it returns true.
 * wake() starts it again; calling it while it's running does nothing.
 */
export function frameLoop(frame: (dt: number) => boolean) {
  let id = 0;
  let last = 0;
  const tick = (now: number) => {
    // Capped, so a frame after a stall (a background tab, say) can't fling anything.
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    id = frame(dt) ? requestAnimationFrame(tick) : 0;
  };
  return {
    wake() {
      if (id) return;
      last = performance.now();
      id = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(id);
      id = 0;
    },
  };
}
