"use client";

import { useState, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { Rich } from "@/lib/rich";
import { Backdrop, Roll } from "../ui";

function formatTime() {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: site.timeZone,
  }).format(new Date());
}

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 15_000);
  return () => clearInterval(id);
}

export function LocalTime() {
  const time = useSyncExternalStore(subscribe, formatTime, () => "");
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden="true" className="size-[7px] rounded-full bg-ac" />
      {time ? `${time} ${site.timeZoneLabel}` : site.timeZoneLabel}
    </span>
  );
}

const never = () => () => {};

/** Read in the browser, so it's right in January even if the site was built in December. */
function Year() {
  return useSyncExternalStore(never, () => new Date().getFullYear(), () => null);
}

export function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      data-cursor={site.labels.copy}
      data-magnetic
      className="btn-fill inline-flex min-h-[46px] items-center gap-2 rounded-full bg-ac px-5 font-mono text-[13px] tracking-[0.1em] text-on uppercase [--fill:var(--color-dtx)]"
    >
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V5a1 1 0 0 1 1-1h10" />
      </svg>
      <span aria-live="polite">{copied ? site.labels.copied : site.labels.copy}</span>
    </button>
  );
}

const footLabel = "mb-3 font-mono text-xs tracking-[0.14em] text-dmu uppercase";

/** The circles around "Let's talk.": radius and strength, a little fainter the further out they are. */
const RINGS = [
  { r: 130, opacity: 0.08 },
  { r: 210, opacity: 0.075 },
  { r: 300, opacity: 0.07 },
  { r: 400, opacity: 0.065 },
  { r: 510, opacity: 0.06 },
  { r: 630, opacity: 0.055 },
];

export function Contact() {
  const { contact } = site;
  return (
    // The page ends the way it began: the hero's column lines, glow and grain, plus circles
    // spreading out from the heading. The footer runs up behind the curve above it (by the
    // curve's height, --curve-h, padded back down), so all of that reaches the bulge's edge;
    // it sits just under the curve (z-[5]) so the bulge stays on top.
    <footer id="contact" className="relative isolate z-[5] -mt-(--curve-h) overflow-hidden bg-dk pt-(--curve-h) text-dtx">
      <Backdrop>
        <div className="contact-bg grain absolute inset-0" />
        {/* Centred on the heading: the curve's height, the top padding, the label's line and gap
            (40px), then half the heading's height (its size × 0.95 line height ÷ 2). Drawn in
            once (data-rings). */}
        <svg
          data-rings
          viewBox="0 0 1400 1400"
          fill="none"
          stroke="#ede7dc"
          className="contact-rings absolute top-[calc(var(--curve-h)_+_clamp(32px,5vw,80px)_+_40px_+_clamp(64px,10vw,152px)_*_0.475)] left-1/2 aspect-square w-[min(1400px,260vw)] -translate-x-1/2 -translate-y-1/2"
        >
          {RINGS.map(({ r, opacity }) => (
            <circle
              key={r}
              cx="700"
              cy="700"
              r={r}
              strokeOpacity={opacity}
              vectorEffect="non-scaling-stroke"
              pathLength={1}
              strokeDasharray="1 1"
              transform="rotate(-90 700 700)"
            />
          ))}
        </svg>
      </Backdrop>
      <div className="mx-auto max-w-[1280px] px-5 pt-[clamp(32px,5vw,80px)] pb-[clamp(56px,6vw,96px)] text-center sm:px-8 lg:px-12">
        <p data-reveal className="eyebrow mb-5 text-acd">
          {contact.label}
        </p>
        <h2 data-split className="text-[clamp(64px,10vw,152px)] leading-[0.95] font-semibold tracking-[-0.05em] text-dhead">
          <Rich text={contact.heading} accentClassName="accent-serif text-acd" />
        </h2>
        <div data-reveal className="mt-11 flex flex-wrap items-center justify-center gap-x-5 gap-y-3.5">
          <a
            href={`mailto:${site.email}`}
            className="text-[clamp(22px,2.6vw,34px)] break-all text-dtx underline decoration-dtx/30 underline-offset-8 transition-colors hover:text-acd hover:decoration-acd"
          >
            {site.email}
          </a>
          <CopyEmail />
        </div>

        <div data-stagger className="mt-[clamp(72px,9vw,128px)] flex flex-wrap justify-between gap-8 border-t border-dline pt-8 text-left">
          <div className="min-w-0 flex-[2_1_260px]">
            <p className="text-[22px] font-semibold tracking-[-0.02em]">
              {site.name.first} <span className="accent-serif">{site.name.last}</span>
            </p>
            <p className="mt-2 text-[15px] text-dmu">{contact.footerLine}</p>
          </div>
          <nav aria-label="Footer" className="flex-[1_1_140px]">
            <p className={footLabel}>{site.labels.menu}</p>
            <ul className="flex flex-col gap-1.5 text-[15px]">
              {site.nav.slice(0, 4).map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="transition-colors hover:text-acd">
                    <Roll>{l.label}</Roll>
                  </a>
                </li>
              ))}
              <li>
                <a href="/resume" className="transition-colors hover:text-acd">
                  <Roll>{site.labels.resume}</Roll>
                </a>
              </li>
            </ul>
          </nav>
          <div className="flex-[1_1_140px]">
            <p className={footLabel}>{site.labels.socials}</p>
            <ul className="flex flex-col gap-1.5 text-[15px]">
              {site.socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-acd">
                    <Roll>{s.label} ↗</Roll>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex-[1_1_160px]">
            <p className={footLabel}>{site.labels.localTime}</p>
            <p className="text-[15px]">
              <LocalTime />
            </p>
          </div>
        </div>
        <p className="mt-10 text-left font-mono text-xs text-dmu">
          © <Year /> {site.name.first} {site.name.last}
        </p>
      </div>
    </footer>
  );
}
