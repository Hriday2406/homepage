"use client";

import { useState, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { Rich } from "@/lib/rich";
import { Roll } from "../ui";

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
      data-cursor="Copy"
      data-magnetic
      className="btn-fill inline-flex min-h-[46px] items-center gap-2 rounded-full bg-ac px-5 font-mono text-[13px] tracking-[0.1em] text-on uppercase [--fill:var(--color-dtx)]"
    >
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V5a1 1 0 0 1 1-1h10" />
      </svg>
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

const footLabel = "mb-3 font-mono text-xs tracking-[0.14em] text-dmu uppercase";

export function Contact() {
  const { contact } = site;
  return (
    <footer id="contact" className="relative z-10 bg-dk text-dtx">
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
            <p className={footLabel}>Menu</p>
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
                  <Roll>Resume</Roll>
                </a>
              </li>
            </ul>
          </nav>
          <div className="flex-[1_1_140px]">
            <p className={footLabel}>Socials</p>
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
            <p className={footLabel}>Local time</p>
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
