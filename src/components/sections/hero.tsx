import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { Header } from "../header";
import { delay, Roll } from "../ui";

/**
 * One span per letter for the intro in globals.css (.hero-char): --i orders the letters
 * across the whole name, --j within this word (the surname's weight wave uses it).
 */
const letters = (text: string, from: number) =>
  Array.from(text).map((c, i) => (
    <span key={i} className="hero-char" style={{ "--i": from + i, "--j": i } as CSSProperties}>
      {c}
    </span>
  ));

// Drafting crosses where the column lines (every sixth of the width) meet three guide
// rows, as [column, row %]. The middle row only at the outer columns, so none sits behind
// the name.
const CROSSES = [
  ...[1, 2, 3, 4, 5].map((c) => [c, 14]),
  [1, 50],
  [5, 50],
  ...[1, 2, 3, 4, 5].map((c) => [c, 86]),
];

function Crosses({ className }: { className: string }) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      {CROSSES.map(([c, r]) => (
        <span key={`${c}-${r}`} className="hero-cross" style={{ left: `${(c / 6) * 100}%`, top: `${r}%` }} />
      ))}
    </div>
  );
}

const pill =
  "btn-fill rise inline-flex min-h-[52px] items-center rounded-full px-8 text-[15px] font-medium uppercase tracking-[0.04em] transition-colors";

export function Hero() {
  const { first, last } = site.name;
  return (
    <section id="top" data-hero className="hero-bg grain relative isolate flex min-h-svh flex-col overflow-hidden">
      <Header />
      {/* Blueprint marks: crosses on the column lines, a ruler along the bottom edge and notes
          in the corners. The spotlight holds an accent copy of the crosses, masked to a circle
          around the pointer, so the ones nearby light up as it passes. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]">
        <Crosses className="text-ink/20" />
        <div className="hero-ruler absolute inset-x-0 bottom-0 text-ink/15" />
        <div className="absolute inset-x-0 bottom-7 mx-auto hidden max-w-[1280px] justify-between px-5 font-mono text-[11px] tracking-[0.14em] text-mu uppercase opacity-70 sm:flex sm:px-8 lg:px-12">
          <span>{site.hero.coordinates}</span>
          <span>{site.hero.sheet}</span>
        </div>
      </div>
      <div data-spotlight aria-hidden="true" className="spotlight pointer-events-none absolute inset-0 z-[1]">
        <Crosses className="hero-lit text-ac" />
      </div>

      <div
        data-hero-inner
        className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center px-5 pt-36 pb-24 text-center sm:px-8 lg:px-12 lg:pt-44 lg:pb-32"
      >
        <div className="relative">
          <h1 className="font-semibold text-ink">
            <span className="sr-only">
              {first} {last}
            </span>{" "}
            <span aria-hidden="true" data-hero-name className="inline-flex cursor-default flex-col items-center select-none">
              <span className="hero-line text-[clamp(76px,13.5vw,200px)] leading-[0.92] tracking-[-0.055em]">
                {letters(first, 0)}
              </span>
              {/* This space and the one before this span keep the heading's text as words for
                  search engines: "Hriday Budhiraja Hriday Budhiraja", not "…BudhirajaHridayBudhiraja".
                  Neither shows: a flex column drops this one, and the other starts the line. */}{" "}
              <span
                data-weight
                className="hero-line pl-[clamp(0px,6vw,96px)] font-serif text-[clamp(60px,11vw,160px)] leading-[1.05] font-light tracking-[-0.02em] italic"
              >
                {letters(last, first.length)}
              </span>
            </span>
          </h1>

          <a
            href="#about"
            aria-label="Scroll to About"
            data-magnetic
            className="rise group absolute -right-10 top-2 hidden size-28 lg:block"
            style={delay(1.05)}
          >
            <svg aria-hidden="true" viewBox="0 0 112 112" className="spin-slow absolute inset-0 size-full">
              <defs>
                <path id="badge-ring" d="M56,56 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" />
              </defs>
              <text className="fill-ink font-mono text-[9.5px] tracking-[2.2px]">
                <textPath href="#badge-ring">{site.hero.badge}</textPath>
              </text>
            </svg>
            <span className="absolute inset-8 flex items-center justify-center rounded-full bg-ac text-on transition-transform duration-300 ease-out group-hover:scale-110">
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-transform duration-300 ease-out group-hover:-rotate-45"
              >
                <path d="M7 7l10 10M17 9v8H9" />
              </svg>
            </span>
          </a>
        </div>

        {/* Never fully transparent while it waits (rise-lit in globals.css): it's the largest
            text on the screen, so it's what Largest Contentful Paint measures. */}
        <p className="rise rise-lit mt-10 max-w-[540px] text-[clamp(20px,1.8vw,25px)] leading-[1.4] text-tx" style={delay(0.75)}>
          {site.hero.tagline}
        </p>
        <p className="rise eyebrow mt-7 text-[14px] text-act" style={delay(0.85)}>
          {site.hero.roles}
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3.5">
          <a
            href="#work"
            data-magnetic="0.3"
            className={`${pill} bg-ac text-on [--fill:var(--color-ink)] hover:text-pg`}
            style={delay(0.95)}
          >
            <Roll center hover={`${site.hero.buttons.work} ↓`}>
              {site.hero.buttons.work}
            </Roll>
          </a>
          <a
            href="#contact"
            data-magnetic="0.3"
            className={`${pill} border-2 border-ink text-ink [--fill:var(--color-ink)] hover:text-pg`}
            style={delay(1.03)}
          >
            <Roll center hover={`${site.hero.buttons.contact} →`}>
              {site.hero.buttons.contact}
            </Roll>
          </a>
          <a href="/resume" data-magnetic="0.3" className={`${pill} border border-ol text-ink [--fill:var(--color-ink)] hover:text-pg`} style={delay(1.11)}>
            <Roll center hover={`${site.labels.resume} ↗`}>
              {site.labels.resume}
            </Roll>
          </a>
        </div>
      </div>
    </section>
  );
}
