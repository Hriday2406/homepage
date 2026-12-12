"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site, type Link, type Project } from "@/content/site";
import { finePointer, gsap } from "@/lib/gsap";
import { advance, frameLoop, place, spring } from "@/lib/spring";
import { Rich } from "@/lib/rich";

const isExternal = (href: string) => href.startsWith("http");
const pad = (n: number) => String(n).padStart(2, "0");
const curtain = "ease-[cubic-bezier(0.76,0,0.24,1)]";

type LinkProps = { link: Link; className: string; stretch?: boolean; cursor?: string };

/** stretch makes the link cover its whole row (the row needs `relative`), so the row is one click target. */
function ProjectLink({ link, className, stretch = false, cursor }: LinkProps) {
  if (!link.href) return <span className={`${className} opacity-60`}>{link.label}</span>;
  return (
    <a
      href={link.href}
      data-cursor={cursor}
      className={`${className} ${stretch ? "after:absolute after:inset-0" : ""}`}
      {...(isExternal(link.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {link.label} {isExternal(link.href) ? "↗" : "→"}
    </a>
  );
}

function Shot({ project, sizes }: { project: Project; sizes: string }) {
  return project.image ? (
    <Image src={project.image} alt={`${project.name} screenshot`} fill sizes={sizes} className="object-cover object-top" />
  ) : (
    <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
      <span className="text-[clamp(32px,8vw,44px)] leading-none font-semibold tracking-[-0.04em] text-ink/70">{project.name}</span>
      <span className="font-mono text-xs tracking-[0.1em] text-mu2 uppercase">{site.projects.noImage}</span>
    </span>
  );
}

// Size of the hover preview, matching its h-72 w-[460px] classes, and its gap from the hovered row.
const card = { w: 460, h: 288, gap: 28 };

function DesktopList({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<number | null>(null);
  // The screenshot on show; it stays put while the card fades away.
  const [shot, setShot] = useState(0);
  const activeRef = useRef<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const wake = useRef<() => void>(() => {});

  const hover = (i: number | null) => {
    setActive(i);
    if (i !== null) setShot(i);
  };

  useEffect(() => {
    activeRef.current = active;
    wake.current();
  }, [active]);

  // While a row is hovered, the card follows on springs: sideways it trails the pointer
  // (kept inside the list, so the page never scrolls sideways), and it sits just above
  // that row, or just below it when it doesn't fit above and there's more room below, so
  // it never covers what's being read. It leans into its own sideways speed. It's placed
  // every frame because rows open and close with an animation.
  useEffect(() => {
    const list = listRef.current;
    const el = previewRef.current;
    if (!list || !el) return;
    const x = spring(0, 150, 22);
    const y = spring(0, 150, 22);
    let fresh = true;
    const loop = frameLoop((dt) => {
      const i = activeRef.current;
      if (i === null) {
        fresh = true;
      } else {
        const box = list.getBoundingClientRect();
        const row = list.children[i].getBoundingClientRect();
        const above = row.top - card.h - card.gap;
        const useAbove = above >= 0 || row.top > window.innerHeight - row.bottom;
        x.target = gsap.utils.clamp(0, box.width - card.w, pointer.current.x - box.left - card.w / 2);
        y.target = (useAbove ? above : row.bottom + card.gap) - box.top;
        if (fresh) {
          // Appearing: start where it belongs instead of sliding over from the last spot.
          place(x, x.target);
          place(y, y.target);
          fresh = false;
        }
      }
      const movingX = advance(x, dt);
      const movingY = advance(y, dt);
      const lean = gsap.utils.clamp(-8, 8, x.velocity * 0.012);
      el.style.transform = `translate3d(${x.value}px, ${y.value}px, 0) rotate(${lean}deg)`;
      return i !== null || movingX || movingY;
    });
    wake.current = loop.wake;
    return () => {
      loop.stop();
      wake.current = () => {};
    };
  }, []);

  // Scrolling moves rows under a still pointer, so work out which one it's over now.
  useEffect(() => {
    const onScroll = () => {
      if (activeRef.current === null || !finePointer()) return;
      const row = document.elementFromPoint(pointer.current.x, pointer.current.y)?.closest<HTMLElement>("[data-row]");
      const next = row && listRef.current?.contains(row) ? Number(row.dataset.row) : null;
      if (next === activeRef.current) return;
      setActive(next);
      if (next !== null) setShot(next);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onMove = (e: React.MouseEvent) => {
    pointer.current = { x: e.clientX, y: e.clientY };
  };

  return (
    <div ref={listRef} onMouseMove={onMove} onMouseLeave={() => hover(null)} className="relative hidden border-t border-ln lg:block">
      {projects.map((p, i) => {
        const on = active === i;
        return (
          <div
            key={p.name}
            data-row={i}
            data-reveal
            data-cursor={p.primary.href ? undefined : site.projects.cursor.soon}
            onMouseEnter={() => hover(i)}
            onFocus={() => hover(i)}
            className="relative flex items-start gap-10 border-b border-ln py-9"
          >
            {/* The number rolls away to an arrow */}
            <span aria-hidden="true" className="mt-[22px] grid h-5 w-14 shrink-0 overflow-hidden font-mono text-sm">
              <span className={`[grid-area:1/1] text-mu2 transition-[translate,opacity] duration-300 ${on ? "-translate-y-full opacity-0" : ""}`}>
                {pad(i + 1)}
              </span>
              <span className={`[grid-area:1/1] text-act transition-[translate,opacity] duration-300 ${on ? "" : "translate-y-full opacity-0"}`}>→</span>
            </span>
            <div className="min-w-0 flex-1">
              {/* The title steps forward and takes the accent colour */}
              <h3
                className={`text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-semibold tracking-[-0.04em] transition-[color,translate] duration-500 ${curtain} ${on ? "translate-x-3 text-act" : "text-ink"}`}
              >
                {p.name}
              </h3>
              <div className={`grid transition-[grid-template-rows,opacity] duration-500 ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                <div className="overflow-hidden">
                  <p className="mt-3.5 max-w-[560px] text-tx2">
                    <span className="font-medium text-ink">{p.tagline}.</span> {p.description}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2 text-sm text-tx2">
                    {p.stack.map((s, j) => (
                      <li
                        key={s}
                        className={`rounded-full border border-chip px-3.5 py-1 transition-[translate,opacity] duration-500 ${on ? "" : "translate-y-2 opacity-0"}`}
                        style={{ transitionDelay: on ? `${120 + j * 40}ms` : "0ms" }}
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2 pt-6 font-mono text-[13px] tracking-[0.14em] uppercase">
              <ProjectLink link={p.primary} stretch cursor={site.projects.cursor.open} className={`transition-colors ${on ? "text-act" : "text-ink"}`} />
              {p.secondary && <ProjectLink link={p.secondary} className="relative text-mu" />}
            </div>
            {/* An accent rule grows along the bottom of the hovered row */}
            <span
              aria-hidden="true"
              className={`absolute -bottom-px left-0 h-0.5 w-full origin-left bg-ac transition-[scale] duration-500 ${curtain} ${on ? "scale-x-100" : "scale-x-0"}`}
            />
          </div>
        );
      })}

      <div ref={previewRef} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-10 h-72 w-[460px]">
        <div
          className={`relative size-full overflow-hidden rounded-[18px] border border-phb bg-ph shadow-[0_30px_70px_rgba(17,16,14,0.22)] transition-[opacity,scale] duration-400 ${curtain} ${active === null ? "scale-75 opacity-0" : "scale-100 opacity-100"}`}
        >
          {/* The screenshots sit on top of each other and crossfade */}
          {projects.map((p, i) => (
            <div
              key={p.name}
              className={`absolute inset-0 transition-[opacity,scale] duration-700 ease-out ${i === shot ? "scale-100 opacity-100" : "scale-105 opacity-0"}`}
            >
              <Shot project={p} sizes="520px" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Where each phone card sticks, just under the menu button, each a little lower than the last. */
const stickAt = (i: number) => 88 + i * 12;

function MobileCards({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(root.children);

      // Each card rises in the first time it's seen.
      cards.forEach((card) => {
        gsap.from(card, { y: 40, autoAlpha: 0, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: card, start: "top 92%", once: true } });
      });

      // As the next card slides up over it, a card sinks back: a little smaller and darker.
      // Worked out from where the next card is, since stuck cards don't move with the page.
      let queued = 0;
      const update = () => {
        queued = 0;
        const vh = window.innerHeight;
        const progress = cards.map((card, i) => {
          const next = cards[i + 1];
          if (!next) return 0;
          return gsap.utils.clamp(0, 1, (vh - next.getBoundingClientRect().top) / (vh - stickAt(i + 1)));
        });
        cards.forEach((card, i) => {
          card.style.scale = String(1 - 0.08 * progress[i]);
          const shade = card.querySelector<HTMLElement>("[data-card-shade]");
          if (shade) shade.style.opacity = String(0.55 * progress[i]);
        });
      };
      const onScroll = () => {
        if (!queued) queued = requestAnimationFrame(update);
      };
      update();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      return () => {
        cancelAnimationFrame(queued);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        cards.forEach((card) => {
          card.style.scale = "";
          const shade = card.querySelector<HTMLElement>("[data-card-shade]");
          if (shade) shade.style.opacity = "";
        });
      };
    });
    return () => mm.revert();
  }, []);

  return (
    // The cards stick under the menu button and stack up as you scroll.
    <div ref={ref} className="flex flex-col gap-5 lg:hidden">
      {projects.map((p, i) => {
        const href = p.primary.href;
        return (
          <article
            key={p.name}
            className="sticky flex origin-top flex-col gap-4 rounded-[28px] bg-[#1f1d1a] p-3 text-dtx shadow-[0_-10px_30px_rgba(17,16,14,0.28)]"
            style={{ top: stickAt(i) }}
          >
            <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] bg-ph">
              <div className="absolute inset-0">
                <Shot project={p} sizes="(max-width: 1024px) 100vw, 460px" />
              </div>
              <span className="absolute top-3 left-3 rounded-full bg-[#11100e] px-3 py-1 font-mono text-xs text-dtx">
                {pad(i + 1)}
              </span>
            </div>
            <div className="flex flex-col gap-3 px-2.5 pb-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[28px] leading-[1.1] font-semibold tracking-[-0.03em]">{p.name}</h3>
                  <p className="mt-1 font-mono text-xs tracking-[0.06em] text-dmu uppercase">{p.tagline}</p>
                </div>
                {href ? (
                  <a
                    href={href}
                    aria-label={`${p.primary.label}: ${p.name}`}
                    {...(isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-ac text-on shadow-[0_0_16px_rgba(255,77,46,0.3)]"
                  >
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </a>
                ) : (
                  <span className="shrink-0 rounded-full border border-dline px-3 py-1.5 font-mono text-[11px] tracking-[0.1em] text-dmu uppercase">
                    {p.primary.label}
                  </span>
                )}
              </div>
              <p className="text-[15px] leading-[1.55] text-dnote">
                {p.description}
              </p>
              <ul className="flex flex-wrap gap-1.5 font-mono text-xs tracking-[0.06em] uppercase">
                {p.stack.map((s) => (
                  <li key={s} className="rounded-full border border-dtx/20 px-3 py-1">
                    {s}
                  </li>
                ))}
              </ul>
              {/* The second link (usually the code), on its own row under a rule, tall enough to tap */}
              {p.secondary && (
                <div className="mt-1 border-t border-dline">
                  <ProjectLink
                    link={p.secondary}
                    className="inline-flex min-h-11 items-center font-mono text-xs tracking-[0.14em] text-dmu uppercase transition-colors hover:text-acd"
                  />
                </div>
              )}
            </div>
            {/* Darkens as the next card covers this one */}
            <span data-card-shade aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[28px] bg-black opacity-0" />
          </article>
        );
      })}
    </div>
  );
}

/** Circumference of the stamp's text ring (r 96), so the words fill it exactly once. */
const STAMP_RING = 2 * Math.PI * 96;

/**
 * A faint "SHIPPED" stamp in the empty space beside the heading, set like the hero's badge
 * but never spinning on its own: it turns a little as the section passes (data-spin). It sits
 * above the list, so the hover preview never meets it. Only on wide screens.
 */
function Stamp() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute top-[clamp(48px,6vw,112px)] right-12 hidden -rotate-12 text-ink opacity-[0.08] lg:block">
      <svg data-spin="60" viewBox="0 0 240 240" className="size-[clamp(200px,17vw,240px)]">
        <defs>
          <path id="stamp-ring" d="M120,120 m-96,0 a96,96 0 1,1 192,0 a96,96 0 1,1 -192,0" />
        </defs>
        <circle cx="120" cy="120" r="116" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="120" cy="120" r="76" fill="none" stroke="currentColor" />
        <text className="fill-current font-mono text-[17px] font-semibold uppercase">
          <textPath href="#stamp-ring" textLength={STAMP_RING - 14} lengthAdjust="spacing">
            {Array(3).fill(`${site.projects.stamp} ✦`).join(" ")}
          </textPath>
        </text>
        {/* The star as a shape, so it sits exactly in the middle (a font's ✦ leans and rides its baseline) */}
        <path
          className="fill-current"
          d="M120 97C121.6 113 127 118.4 143 120C127 121.6 121.6 127 120 143C118.4 127 113 121.6 97 120C113 118.4 118.4 113 120 97Z"
        />
      </svg>
    </div>
  );
}

export function Projects() {
  const { projects } = site;
  return (
    <section id="projects" className="relative bg-pg">
      <div className="relative mx-auto max-w-[1280px] px-5 py-[clamp(72px,9vw,140px)] sm:px-8 lg:px-12">
        <Stamp />
        <p data-reveal className="eyebrow mb-5 text-act">
          {projects.label}
        </p>
        <h2 data-split className="text-[clamp(48px,6.4vw,96px)] leading-none font-semibold tracking-[-0.045em] text-ink">
          <Rich text={projects.heading} />
        </h2>
        <div aria-hidden="true" data-line className="mt-[18px] mb-[clamp(40px,5vw,72px)] h-[3px] w-24 rounded-sm bg-linear-to-r from-ac to-transparent" />

        <DesktopList projects={projects.items} />
        <MobileCards projects={projects.items} />

        <p className="mt-9 text-[15px]">
          <a href={projects.earlier.href} target="_blank" rel="noopener noreferrer" className="text-tx2 underline-offset-4 hover:text-act hover:underline">
            {projects.earlier.label}
          </a>
        </p>
      </div>
    </section>
  );
}
