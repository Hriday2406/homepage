import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { Header } from "../header";
import { Roll } from "../ui";

const delay = (s: number) => ({ "--delay": `${s}s` }) as CSSProperties;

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

const pill =
  "btn-fill rise inline-flex min-h-[52px] items-center rounded-full px-8 text-[15px] font-medium uppercase tracking-[0.04em] transition-colors";

export function Hero() {
  const { first, last } = site.name;
  return (
    <section id="top" data-hero className="hero-bg grain relative isolate flex min-h-svh flex-col overflow-hidden">
      <Header />
      <div data-spotlight aria-hidden="true" className="spotlight pointer-events-none absolute inset-0 z-[1]" />

      <div
        data-hero-inner
        className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center px-5 pt-36 pb-24 text-center sm:px-8 lg:px-12 lg:pt-44 lg:pb-32"
      >
        <div className="relative">
          <h1 className="font-semibold text-ink">
            <span className="sr-only">
              {first} {last}
            </span>
            <span aria-hidden="true" data-hero-name className="inline-flex cursor-default flex-col items-center select-none">
              <span className="hero-line text-[clamp(76px,13.5vw,200px)] leading-[0.92] tracking-[-0.055em]">
                {letters(first, 0)}
              </span>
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

        <p className="rise mt-10 max-w-[540px] text-[clamp(20px,1.8vw,25px)] leading-[1.4] text-tx" style={delay(0.75)}>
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
            <Roll center hover="See my work ↓">See my work</Roll>
          </a>
          <a
            href="#contact"
            data-magnetic="0.3"
            className={`${pill} border-2 border-ink text-ink [--fill:var(--color-ink)] hover:text-pg`}
            style={delay(1.03)}
          >
            <Roll center hover="Contact →">Contact</Roll>
          </a>
          <a href="/resume" data-magnetic="0.3" className={`${pill} border border-ol text-ink [--fill:var(--color-ink)] hover:text-pg`} style={delay(1.11)}>
            <Roll center hover="Resume ↗">Resume</Roll>
          </a>
        </div>
      </div>
    </section>
  );
}
