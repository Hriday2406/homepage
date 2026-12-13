"use client";

// The floating menu button and the menu panel it opens. The panel opens as a circle
// growing out of the button, the links rise into place one after another, and closing
// plays the same thing backwards.
//
// The button also says where you are on the page: a ring inside its edge has one arc per
// section, each filling as you scroll through that section, and hovering it slides out
// a label with the current section's number and name.

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { site, workTotal } from "@/content/site";
import { getLenis, gsap, reducedMotion, scrollToHash } from "@/lib/gsap";
import { pad } from "@/lib/template";
import { CopyEmail, LocalTime } from "./sections/contact";
import { ThemeToggle } from "./theme";
import { Backdrop, Roll } from "./ui";

// Shared by the floating button and the close button, so one sits exactly over the other.
const spot = "fixed top-6 right-5 sm:right-8 lg:top-7 lg:right-12";
const bar = "absolute h-[1.6px] w-5 rounded-full bg-current";

// The menu button's two lines: a long one over a short one, ends lined up on the right.
// Hovering swaps their lengths. They sit 3.5px either side of the middle, where the close
// button's bars start (openMenu), so the lines turn into its cross without a jump.
const line = "absolute right-0 h-[1.6px] rounded-full bg-current transition-[width] duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none";
const LONG = 20;
const SHORT = 12;

// What {n} stands for in each menu note (site.ts, nav).
const counts: Record<string, number> = { "#work": workTotal, "#projects": site.projects.items.length };
const note = (link: (typeof site.nav)[number]) => link.note.replace("{n}", String(counts[link.href] ?? ""));

// Ripples round the close button inside the open menu: radius and strength, fainter further
// out. The svg is 1800 wide, so its centre (900, 900) is where the button is.
const RIPPLES = [
  { r: 80, opacity: 0.09 },
  { r: 160, opacity: 0.08 },
  { r: 260, opacity: 0.07 },
  { r: 380, opacity: 0.06 },
  { r: 520, opacity: 0.05 },
  { r: 680, opacity: 0.04 },
  { r: 860, opacity: 0.035 },
];

const metaLabel = "mb-3 font-mono text-xs tracking-[0.14em] text-dmu uppercase";

// The section ring: one arc per section around a circle just inside the 48px button,
// starting at the top and going clockwise, with a small gap between arcs. The radius
// leaves about a pixel of the button showing outside the stroke.
const RING = { r: 21.5, c: 24, gap: 12, stroke: 2.75 };
const ringPoint = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(RING.c + RING.r * Math.cos(a)).toFixed(2)} ${(RING.c + RING.r * Math.sin(a)).toFixed(2)}`;
};
const ringArc = (i: number, count: number) => {
  const span = 360 / count;
  const start = -90 + i * span + RING.gap / 2;
  return `M${ringPoint(start)}A${RING.r} ${RING.r} 0 0 1 ${ringPoint(start + span - RING.gap)}`;
};

export function Menu() {
  const [open, setOpen] = useState(false);
  // The section being read, as an index into site.nav; -1 above the first one.
  const [current, setCurrent] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGGElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const itemsRef = useRef<HTMLUListElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const barsRef = useRef<HTMLSpanElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const closing = useRef(false);

  // On desktop the button pops in once the header has scrolled away; on phones it's
  // always there. The ring, the label and the open menu's progress lines follow the scroll too.
  useEffect(() => {
    const wrap = wrapRef.current;
    const fills = ringRef.current ? (Array.from(ringRef.current.children) as SVGPathElement[]) : [];
    const lines = itemsRef.current ? Array.from(itemsRef.current.querySelectorAll<HTMLElement>("[data-progress]")) : [];
    if (!wrap) return;
    const sections = site.nav.map((link) => document.querySelector<HTMLElement>(link.href));

    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      wrap.toggleAttribute("data-shown", y > 80);

      // The reading line runs from the top of the screen, at the top of the page, to the
      // bottom of the screen, at the bottom of the page, so the last section can fill
      // all the way even though it never reaches the top of the screen.
      const view = window.innerHeight;
      const max = document.documentElement.scrollHeight - view;
      const reading = y + view * (max > 0 ? Math.min(1, y / max) : 0);

      let now = -1;
      sections.forEach((el, i) => {
        if (!el) return;
        const box = el.getBoundingClientRect();
        const top = box.top + y;
        const progress = Math.min(1, Math.max(0, (reading - top) / box.height));
        fills[i]?.style.setProperty("stroke-dashoffset", String(1 - progress));
        lines[i]?.style.setProperty("scale", `${progress} 1`);
        if (reading >= top) now = i;
      });
      setCurrent(now);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const bars = () => (barsRef.current ? Array.from(barsRef.current.children) : []);
  const rises = () => itemsRef.current?.querySelectorAll("[data-rise]") ?? [];
  const ripples = () => panelRef.current?.querySelectorAll("[data-ripple]") ?? [];

  // The circle's centre (the close button, which sits where the menu button does) and
  // the radius that just covers the panel's far corner, as clip-path circles.
  const circles = (panel: HTMLElement, close: HTMLElement) => {
    const box = panel.getBoundingClientRect();
    const btn = close.getBoundingClientRect();
    const cx = btn.left + btn.width / 2 - box.left;
    const cy = btn.top + btn.height / 2 - box.top;
    const radius = Math.hypot(Math.max(cx, box.width - cx), Math.max(cy, box.height - cy));
    const at = `at ${cx}px ${cy}px`;
    return { closed: `circle(${btn.width / 2}px ${at})`, open: `circle(${radius}px ${at})` };
  };

  const openMenu = () => {
    const dialog = dialogRef.current;
    const panel = panelRef.current;
    const close = closeRef.current;
    if (!dialog || !panel || !close || dialog.open) return;
    closing.current = false;
    // A native modal <dialog> keeps focus inside and sits above everything, so none of that is done by hand.
    dialog.showModal();
    setOpen(true);
    window.dispatchEvent(new Event("toplayer")); // keeps the custom cursor above the menu
    getLenis()?.stop();
    const [top, bottom] = bars();
    if (reducedMotion()) {
      gsap.set(top, { y: 0, rotation: 45 });
      gsap.set(bottom, { y: 0, x: 0, width: LONG, rotation: -45 });
      return;
    }

    // The circle starts as the button and grows until it covers the whole panel.
    const clip = circles(panel, close);
    tl.current?.kill();
    tl.current = gsap
      .timeline()
      .fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power1.out" }, 0)
      .fromTo(panel, { clipPath: clip.closed }, { clipPath: clip.open, duration: 0.8, ease: "expo.inOut" }, 0)
      .fromTo(top, { y: -3.5, rotation: 0 }, { y: 0, rotation: 45, duration: 0.5, ease: "expo.inOut" }, 0)
      // The short line starts lined up on the right, as on the menu button, and grows into the cross.
      .fromTo(
        bottom,
        { y: 3.5, x: (LONG - SHORT) / 2, width: SHORT, rotation: 0 },
        { y: 0, x: 0, width: LONG, rotation: -45, duration: 0.5, ease: "expo.inOut" },
        0,
      )
      .fromTo(rises(), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.05, ease: "expo.out" }, 0.3)
      .fromTo(metaRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" }, 0.55)
      // The ripples spread out from the button behind the growing circle, innermost first.
      .fromTo(
        ripples(),
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, svgOrigin: "900 900", duration: 1.1, stagger: 0.05, ease: "expo.out" },
        0.1,
      );
  };

  const closeMenu = () => {
    const dialog = dialogRef.current;
    if (!dialog?.open || closing.current) return;
    closing.current = true;
    const panel = panelRef.current;
    const close = closeRef.current;
    if (reducedMotion() || !panel || !close) {
      dialog.close();
      return;
    }

    // The links drop away, then the circle shrinks back into the button.
    const clip = circles(panel, close);
    const [top, bottom] = bars();
    tl.current?.kill();
    tl.current = gsap
      .timeline({ onComplete: () => dialog.close() })
      .to(rises(), { yPercent: 110, duration: 0.35, stagger: 0.03, ease: "power2.in" }, 0)
      .to(metaRef.current, { opacity: 0, duration: 0.25 }, 0)
      .to(top, { y: -3.5, rotation: 0, duration: 0.45, ease: "expo.inOut" }, 0)
      .to(bottom, { y: 3.5, x: (LONG - SHORT) / 2, width: SHORT, rotation: 0, duration: 0.45, ease: "expo.inOut" }, 0)
      .to(panel, { clipPath: clip.closed, duration: 0.6, ease: "expo.inOut" }, 0.12)
      .to(backdropRef.current, { opacity: 0, duration: 0.45, ease: "power1.inOut" }, 0.25);
  };

  // Jump to the section while the panel slides away.
  const go = (href: string) => (e: MouseEvent) => {
    e.preventDefault();
    closeMenu();
    scrollToHash(href);
  };

  return (
    <>
      {/* data-menu-spot: hidden while the snake game is on (globals.css) */}
      <div
        ref={wrapRef}
        data-menu-spot
        className={`${spot} z-40 transition-[scale,opacity,visibility] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] lg:invisible lg:scale-0 lg:opacity-0 lg:data-shown:visible lg:data-shown:scale-100 lg:data-shown:opacity-100`}
      >
        <button
          type="button"
          onClick={openMenu}
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={open}
          data-magnetic
          data-cursor-hide
          className="group peer btn-fill drop inline-flex size-12 items-center justify-center rounded-full bg-ink text-pg shadow-[0_10px_30px_rgba(17,16,14,0.25)] transition-colors [--delay:0.3s] [--fill:var(--color-ac)] hover:text-on"
        >
          {/* The section ring. Each fill arc runs 0 to 1 along its own length (pathLength), so
              the scroll handler can set its dash offset straight from the section's progress.
              Over the hover flood the fills turn the button's text colour, since accent on
              accent would vanish. */}
          <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" strokeWidth={RING.stroke} className="absolute inset-0 size-full">
            <g stroke="currentColor" opacity="0.25">
              {site.nav.map((link, i) => (
                <path key={link.href} d={ringArc(i, site.nav.length)} />
              ))}
            </g>
            <g ref={ringRef} className="stroke-ac group-hover:stroke-current group-focus-visible:stroke-current">
              {site.nav.map((link, i) => (
                <path key={link.href} d={ringArc(i, site.nav.length)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />
              ))}
            </g>
          </svg>
          <span aria-hidden="true" className="relative size-5">
            <span className={`${line} top-[calc(50%-4.3px)] w-5 group-hover:w-3 group-focus-visible:w-3`} />
            <span className={`${line} top-[calc(50%+2.7px)] w-3 group-hover:w-5 group-focus-visible:w-5`} />
          </span>
        </button>

        {/* Where you are, sliding out of the button on hover. Not clickable, so it never
            keeps itself open, and the button's label already names it for screen readers. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-full mr-3 -translate-y-1/2 rounded-full border border-navb bg-nav px-4 py-2.5 font-mono text-[11px] leading-none tracking-[0.14em] whitespace-nowrap text-tx uppercase opacity-0 [clip-path:inset(0_0_0_100%_round_9999px)] transition-[clip-path,opacity] duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] peer-hover:opacity-100 peer-hover:[clip-path:inset(0_round_9999px)] peer-focus-visible:opacity-100 peer-focus-visible:[clip-path:inset(0_round_9999px)] motion-reduce:transition-none"
        >
          {current >= 0 ? (
            <>
              <span className="text-act">{pad(current + 1)}</span> — {site.nav[current].label}
            </>
          ) : (
            "Menu"
          )}
        </span>
      </div>

      {/* data-lenis-prevent lets the panel scroll on its own while smooth scrolling is paused */}
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        data-lenis-prevent
        onCancel={(e) => {
          e.preventDefault();
          closeMenu();
        }}
        onClose={() => {
          closing.current = false;
          tl.current?.kill();
          tl.current = null;
          if (panelRef.current) panelRef.current.style.clipPath = "";
          setOpen(false);
          getLenis()?.start();
        }}
        className="m-0 size-full max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 text-dtx backdrop:bg-transparent"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={closeMenu}
          aria-label="Close menu"
          data-cursor-hide
          className={`${spot} btn-fill z-10 inline-flex size-12 items-center justify-center rounded-full bg-dtx text-dk transition-colors [--fill:var(--color-ac)] hover:text-on`}
        >
          <span ref={barsRef} aria-hidden="true" className="relative flex size-5 items-center justify-center">
            <span className={bar} style={{ transform: "rotate(45deg)" }} />
            <span className={bar} style={{ transform: "rotate(-45deg)" }} />
          </span>
        </button>

        <div ref={backdropRef} aria-hidden="true" onClick={closeMenu} className="absolute inset-0 bg-black/60" />

        <div ref={panelRef} className="absolute inset-y-0 right-0 isolate flex w-full flex-col bg-dk md:w-[min(620px,52vw)]">
          {/* The site's drafting look (menu-bg: column lines and a warm glow by the button, plus
              grain) and ripples centred on the close button, which the panel opens out of. The
              ripples' anchor sits at the button's centre: 24px into the 48px button from spot. */}
          <Backdrop>
            <div className="menu-bg grain absolute inset-0" />
            <div className="absolute top-12 right-11 sm:right-14 lg:top-[52px] lg:right-[72px]">
              <svg viewBox="0 0 1800 1800" fill="none" className="absolute top-0 left-0 size-[1800px] stroke-dtx -translate-x-1/2 -translate-y-1/2">
                {RIPPLES.map(({ r, opacity }) => (
                  <circle key={r} data-ripple cx="900" cy="900" r={r} strokeOpacity={opacity} />
                ))}
              </svg>
            </div>
          </Backdrop>
          {/* Beside the close button: 48px for it plus a 12px gap, from the same right edge (spot) */}
          <ThemeToggle className="absolute top-6 right-[80px] sm:right-[104px] lg:top-7 lg:right-[120px]" />
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pt-28 pb-10 lg:pt-[max(7rem,16vh)] sm:px-10 lg:px-14">
            <p className="eyebrow mb-4 text-xs text-dmu">{site.labels.menu}</p>
            <nav aria-label="Menu">
              <ul ref={itemsRef} className="border-t border-dline">
                {site.nav.map((link, i) => {
                  const here = i === current;
                  return (
                    <li key={link.href} className="relative">
                      <a
                        href={link.href}
                        onClick={go(link.href)}
                        aria-current={here ? "location" : undefined}
                        className="block overflow-hidden border-b border-dline py-4 text-[clamp(36px,5vw,56px)] leading-[1.1] font-semibold tracking-[-0.04em] transition-colors hover:text-acd"
                      >
                        {/* Rises into view from the link's clipped bottom edge as the menu opens */}
                        <span data-rise className="flex items-baseline gap-5">
                          <span className="w-6 shrink-0 font-mono text-xs tracking-[0.14em] text-acd">{pad(i + 1)}</span>
                          <Roll hover={<span className="accent-serif">{link.label}</span>}>{link.label}</Roll>
                          {/* You are here: the section being read when the menu opened */}
                          {here && <span aria-hidden="true" className="pulse size-2 shrink-0 self-center rounded-full bg-acd" />}
                          <span className="ml-auto hidden pl-4 text-right font-mono text-xs font-normal tracking-[0.1em] text-dmu sm:block">
                            {note(link)}
                          </span>
                        </span>
                      </a>
                      {/* How far through this section you've read, like its arc on the menu button */}
                      <span
                        aria-hidden="true"
                        data-progress
                        style={{ scale: "0 1" }}
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-acd"
                      />
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div ref={metaRef} className="mt-auto grid gap-8 pt-12 sm:grid-cols-2">
              <div>
                <p className={metaLabel}>{site.labels.socials}</p>
                <ul className="flex flex-col gap-1.5 text-[15px]">
                  {site.socials.map((s) => (
                    <li key={s.href}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-acd">
                        <Roll>{s.label} ↗</Roll>
                      </a>
                    </li>
                  ))}
                </ul>
                <p className={`${metaLabel} mt-7`}>{site.labels.localTime}</p>
                <p className="text-[15px]">
                  <LocalTime />
                </p>
              </div>
              <div>
                <p className={metaLabel}>{site.labels.sayHello}</p>
                <a href={`mailto:${site.email}`} className="text-[15px] break-all transition-colors hover:text-acd">
                  {site.email}
                </a>
                {/* Copy as well as the mail link: on many computers mailto opens nothing */}
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <CopyEmail />
                  <a
                    href="/resume"
                    className="btn-fill inline-flex min-h-12 items-center rounded-full border border-acd px-5 font-mono text-xs tracking-[0.14em] text-acd uppercase transition-colors [--fill:var(--color-acd)] hover:text-dk"
                  >
                    <Roll>{site.labels.resume} ↗</Roll>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
