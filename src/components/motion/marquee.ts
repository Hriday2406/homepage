// The keyword ticker. Its movement is the CSS animation in globals.css (.marquee); this
// only changes how fast that animation plays. Scrolling speeds it up and turns it to run
// the way you're scrolling, and it eases to a stop while the pointer rests on it.

/** How quickly the speed catches up with its target, per second. */
const RESPONSE = 5;

export function marquee() {
  const track = document.querySelector<HTMLElement>("[data-marquee]");
  const host = track?.parentElement;
  const animation = track?.getAnimations()[0];
  if (!track || !host || !animation) return;

  // Start an hour into the loop, so running it backwards never reaches its beginning.
  animation.currentTime = 60 * 60 * 1000;

  let direction = 1;
  let speed = 1;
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
    if (dy !== 0) direction = Math.sign(dy);
    // Up to about 7x its normal speed during a fast scroll.
    const target = 1 + Math.min(Math.abs(dy) * 0.3, 6);
    const ease = 1 - Math.exp(-RESPONSE * dt);
    speed += (target - speed) * ease;
    hover += (hoverTarget - hover) * ease;
    animation.playbackRate = direction * speed * hover;
    frame = requestAnimationFrame(tick);
  };
  const start = () => {
    if (frame) return;
    lastY = window.scrollY;
    last = performance.now();
    animation.play();
    frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    animation.pause();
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
    cancelAnimationFrame(frame);
    host.removeEventListener("pointerenter", rest);
    host.removeEventListener("pointerleave", run);
    animation.playbackRate = 1;
    animation.play();
  };
}
