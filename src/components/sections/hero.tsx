import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { Header } from "../header";

const delay = (s: number) => ({ "--delay": `${s}s` }) as CSSProperties;

const pill =
  "inline-flex min-h-[52px] items-center rounded-full px-8 text-[15px] font-medium uppercase tracking-[0.04em] transition-colors";

export function Hero() {
  return (
    <section id="top" className="hero-bg grain relative isolate overflow-hidden">
      <Header />
      <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col items-center px-5 pt-40 pb-28 text-center sm:px-8 lg:px-12 lg:pt-56 lg:pb-48">
        <div className="relative">
          <h1 className="flex flex-col items-center font-semibold text-ink">
            <span className="rise text-[clamp(76px,13.5vw,200px)] leading-[0.92] tracking-[-0.055em]">{site.name.first}</span>
            <span
              className="rise inline-flex items-center gap-[clamp(12px,2vw,28px)] pl-[clamp(0px,9vw,140px)] font-serif text-[clamp(60px,11vw,160px)] font-light italic leading-[1.05] tracking-[-0.02em]"
              style={delay(0.12)}
            >
              <span aria-hidden="true" className="hidden size-12 shrink-0 items-center justify-center rounded-full border-2 border-ac lg:inline-flex">
                <span className="size-2 rounded-full bg-ink" />
              </span>
              {site.name.last}
            </span>
          </h1>

          <a
            href="#about"
            aria-label="Scroll to About"
            className="rise absolute -right-10 top-2 hidden size-28 lg:block"
            style={delay(0.4)}
          >
            <svg aria-hidden="true" viewBox="0 0 112 112" className="spin-slow absolute inset-0 size-full">
              <defs>
                <path id="badge-ring" d="M56,56 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" />
              </defs>
              <text className="fill-ink font-mono text-[9.5px] tracking-[2.2px]">
                <textPath href="#badge-ring">{site.hero.badge}</textPath>
              </text>
            </svg>
            <span className="absolute inset-8 flex items-center justify-center rounded-full bg-ac text-on transition-transform hover:scale-110">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 7l10 10M17 9v8H9" />
              </svg>
            </span>
          </a>
        </div>

        <p className="rise mt-10 max-w-[540px] text-[clamp(20px,1.8vw,25px)] leading-[1.4] text-tx" style={delay(0.24)}>
          {site.hero.tagline}
        </p>
        <p className="rise eyebrow mt-7 text-[14px] text-act" style={delay(0.32)}>
          {site.hero.roles}
        </p>
        <div className="rise mt-9 flex flex-wrap justify-center gap-3.5" style={delay(0.4)}>
          <a href="#work" className={`${pill} bg-ac text-on hover:bg-ink hover:text-pg`}>
            See my work
          </a>
          <a href="#contact" className={`${pill} border-2 border-ink text-ink hover:bg-ink hover:text-pg`}>
            Contact
          </a>
          <a href="/resume" className={`${pill} border border-ol text-ink hover:border-ink`}>
            Resume
          </a>
        </div>
      </div>
    </section>
  );
}
