import type { CSSProperties, ReactNode } from "react";

/** When an intro played by CSS (.rise and .drop in globals.css) starts, in seconds. */
export const delay = (s: number) => ({ "--delay": `${s}s` }) as CSSProperties;

/**
 * Text that rolls up to a second copy when its link or button is hovered or focused.
 * The copy can differ, e.g. gain an arrow; the box is as wide as the wider of the two.
 * `center` centres both copies in that box, for buttons, so the shorter one doesn't
 * leave a gap on one side.
 */
export function Roll({
  children,
  hover,
  center = false,
  className = "",
}: {
  children: ReactNode;
  hover?: ReactNode;
  center?: boolean;
  className?: string;
}) {
  return (
    <span className={`roll ${center ? "justify-items-center" : ""} ${className}`}>
      <span className="roll-a">{children}</span>
      <span className="roll-b" aria-hidden="true">
        {hover ?? children}
      </span>
    </span>
  );
}

/**
 * The bulge's outline, in a 100 x 100 box stretched to fit: a curve from the top left
 * corner down to `depth` in the middle and back up to the top right.
 */
export const curvePath = (depth: number) => `M0 0H100Q50 ${depth * 2} 0 0Z`;

/** Just the curved edge of the same bulge, for the line drawn along it. */
export const edgePath = (depth: number) => `M0 0Q50 ${depth * 2} 100 0`;

/**
 * The bulging bottom edge of a section, which flattens as you scroll past it
 * (motion/scroll.ts, curves). `curve` fills the bulge with the colour of the section
 * above; `base` is the colour of the one below.
 */
export function Curve({ curve = "fill-pg", base = "bg-dk" }: { curve?: string; base?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={`relative z-10 block h-(--curve-h) w-full ${base} ${curve}`}
    >
      <path data-curve d={curvePath(100)} />
      {/* A hairline along the edge, so the bulge still reads where its colour is close to the
          section below (dark theme). Kept 1px wide however the svg is stretched. */}
      <path data-curve-edge d={edgePath(100)} fill="none" vectorEffect="non-scaling-stroke" className="stroke-ln" />
    </svg>
  );
}

/**
 * A section's background graphic: behind everything in the section, never clickable, and
 * hidden from screen readers. The section needs `relative isolate`, so the layer sits above
 * the section's own background but below its content, and stays inside it.
 */
export function Backdrop({ className = "", children }: { className?: string; children?: ReactNode }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}>
      {children}
    </div>
  );
}
