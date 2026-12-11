"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { site, type Link, type Project } from "@/content/site";
import { Rich } from "@/lib/rich";

const isExternal = (href: string) => href.startsWith("http");

/** stretch makes the link cover its whole row (the row needs `relative`), so the row is one click target. */
function ProjectLink({ link, className, stretch = false }: { link: Link; className: string; stretch?: boolean }) {
  if (!link.href) return <span className={`${className} opacity-60`}>{link.label}</span>;
  return (
    <a
      href={link.href}
      className={`${className} ${stretch ? "after:absolute after:inset-0" : ""}`}
      {...(isExternal(link.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {link.label} {isExternal(link.href) ? "↗" : "→"}
    </a>
  );
}

function Shot({ project, sizes }: { project: Project; sizes: string }) {
  return project.image ? (
    <Image src={project.image} alt={`${project.name} screenshot`} fill sizes={sizes} className="object-cover" />
  ) : (
    <span className="absolute bottom-4 left-5 font-mono text-xs tracking-[0.1em] text-mu2 uppercase">{project.name} · screenshot soon</span>
  );
}

// Size of the hover preview, matching its h-72 w-[460px] classes, and its gap from the hovered row.
const card = { w: 460, h: 288, gap: 28 };

function DesktopList({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const moveTo = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);
  const pointerX = useRef(0);

  useEffect(() => {
    if (!previewRef.current) return;
    moveTo.current = {
      x: gsap.quickTo(previewRef.current, "x", { duration: 0.5, ease: "power3" }),
      y: gsap.quickTo(previewRef.current, "y", { duration: 0.5, ease: "power3" }),
    };
  }, []);

  // While a row is hovered, the card follows the pointer sideways (kept inside the list, so the
  // page never scrolls sideways) and sits just above that row, or just below it when it doesn't
  // fit above and there's more room below, so it never covers what's being read. It's placed
  // every frame because rows open and close with an animation that moves the hovered row.
  useEffect(() => {
    const list = listRef.current;
    if (active === null || !list) return;
    const place = () => {
      const box = list.getBoundingClientRect();
      const row = list.children[active].getBoundingClientRect();
      const above = row.top - card.h - card.gap;
      const useAbove = above >= 0 || row.top > window.innerHeight - row.bottom;
      moveTo.current?.x(gsap.utils.clamp(0, box.width - card.w, pointerX.current - box.left - card.w / 2));
      moveTo.current?.y((useAbove ? above : row.bottom + card.gap) - box.top);
    };
    gsap.ticker.add(place);
    return () => gsap.ticker.remove(place);
  }, [active]);

  const onMove = (e: React.MouseEvent) => {
    pointerX.current = e.clientX;
  };

  const shown = active === null ? null : projects[active];

  return (
    <div ref={listRef} onMouseMove={onMove} onMouseLeave={() => setActive(null)} className="relative hidden border-t border-ln lg:block">
      {projects.map((p, i) => {
        const on = active === i;
        return (
          <div
            key={p.name}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            className={`relative flex items-start gap-10 border-b py-9 transition-colors ${on ? "border-ac" : "border-ln"}`}
          >
            <span className={`w-14 shrink-0 pt-[22px] font-mono text-sm ${on ? "text-act" : "text-mu2"}`}>
              {on ? "→" : String(i + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className={`text-[clamp(40px,4.4vw,64px)] leading-[1.05] font-semibold tracking-[-0.04em] transition-colors ${on ? "text-act" : "text-ink"}`}>
                {p.name}
              </h3>
              <div className={`grid transition-[grid-template-rows,opacity] duration-500 ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                <div className="overflow-hidden">
                  <p className="mt-3.5 max-w-[560px] text-tx2">
                    <span className="font-medium text-ink">{p.tagline}.</span> {p.description}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2 text-sm text-tx2">
                    {p.stack.map((s) => (
                      <li key={s} className="rounded-full border border-chip px-3.5 py-1">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2 pt-6 font-mono text-[13px] tracking-[0.14em] uppercase">
              <ProjectLink link={p.primary} stretch className={on ? "text-act" : "text-ink"} />
              {p.secondary && <ProjectLink link={p.secondary} className="relative text-mu" />}
            </div>
          </div>
        );
      })}

      <div
        ref={previewRef}
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 h-72 w-[460px] overflow-hidden rounded-[18px] border border-phb bg-ph shadow-[0_30px_70px_rgba(17,16,14,0.22)] transition-[opacity,scale] duration-300 ${shown ? "scale-100 opacity-100" : "scale-90 opacity-0"}`}
      >
        {shown && <Shot project={shown} sizes="460px" />}
        {shown?.primary.href && (
          <span className="absolute top-1/2 left-1/2 flex size-[92px] -translate-1/2 items-center justify-center rounded-full border-2 border-ac font-mono text-xs tracking-[0.16em] text-act backdrop-blur-sm">
            VIEW
          </span>
        )}
      </div>
    </div>
  );
}

function MobileCards({ projects }: { projects: Project[] }) {
  return (
    <div className="flex flex-col gap-5 lg:hidden">
      {projects.map((p, i) => {
        const href = p.primary.href;
        return (
          <article key={p.name} className="flex flex-col gap-4 rounded-[28px] bg-[#1f1d1a] p-3 text-dtx shadow-[0_20px_50px_rgba(17,16,14,0.18)]">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] bg-ph">
              <Shot project={p} sizes="(max-width: 1024px) 100vw, 460px" />
              <span className="absolute top-3 left-3 rounded-full bg-[#11100e] px-3 py-1 font-mono text-xs text-dtx">{String(i + 1).padStart(2, "0")}</span>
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
                    className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-ac text-on"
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
              <p className="text-[15px] leading-[1.55] text-dnote">{p.description}</p>
              <ul className="flex flex-wrap gap-1.5 font-mono text-xs tracking-[0.06em] uppercase">
                {p.stack.map((s) => (
                  <li key={s} className="rounded-full border border-dtx/20 px-3 py-1">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function Projects() {
  const { projects } = site;
  return (
    <section id="projects">
      <div className="mx-auto max-w-[1280px] px-5 py-[clamp(72px,9vw,140px)] sm:px-8 lg:px-12">
        <p className="eyebrow mb-5 text-act">{projects.label}</p>
        <h2 data-split className="text-[clamp(48px,6.4vw,96px)] leading-none font-semibold tracking-[-0.045em] text-ink">
          <Rich text={projects.heading} split />
        </h2>
        <div aria-hidden="true" className="mt-[18px] mb-[clamp(40px,5vw,72px)] h-[3px] w-24 rounded-sm bg-linear-to-r from-ac to-transparent" />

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
