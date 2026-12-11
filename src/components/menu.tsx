"use client";

// The floating menu button and the menu panel it opens. The panel opens as a circle
// growing out of the button, the links rise into place one after another, and closing
// plays the same thing backwards.

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { site } from "@/content/site";
import { getLenis, gsap, reducedMotion, scrollToHash } from "@/lib/gsap";
import { ThemeToggle } from "./theme";
import { Roll } from "./ui";

// Shared by the floating button and the close button, so one sits exactly over the other.
const spot = "fixed top-6 right-5 sm:right-8 lg:top-7 lg:right-12";
const bar = "absolute h-[1.6px] w-5 rounded-full bg-current";

export function Menu() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const itemsRef = useRef<HTMLUListElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const barsRef = useRef<HTMLSpanElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const closing = useRef(false);

  // On desktop the button pops in once the header has scrolled away; on phones it's always there.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const update = () => wrap.toggleAttribute("data-shown", window.scrollY > 80);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const bars = () => (barsRef.current ? Array.from(barsRef.current.children) : []);
  const rises = () => itemsRef.current?.querySelectorAll("[data-rise]") ?? [];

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
      gsap.set(bottom, { y: 0, rotation: -45 });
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
      .fromTo(bottom, { y: 3.5, rotation: 0 }, { y: 0, rotation: -45, duration: 0.5, ease: "expo.inOut" }, 0)
      .fromTo(rises(), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.05, ease: "expo.out" }, 0.3)
      .fromTo(metaRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" }, 0.55);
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
      .to(bottom, { y: 3.5, rotation: 0, duration: 0.45, ease: "expo.inOut" }, 0)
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
      <div
        ref={wrapRef}
        className={`${spot} z-40 transition-[scale,opacity,visibility] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] lg:invisible lg:scale-0 lg:opacity-0 lg:data-shown:visible lg:data-shown:scale-100 lg:data-shown:opacity-100`}
      >
        <button
          type="button"
          onClick={openMenu}
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={open}
          data-magnetic
          className="btn-fill drop inline-flex size-12 items-center justify-center rounded-full bg-ink text-pg shadow-[0_10px_30px_rgba(17,16,14,0.25)] transition-colors [--delay:0.3s] [--fill:var(--color-ac)] hover:text-on"
        >
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M5 8.5h14M5 15.5h14" />
          </svg>
        </button>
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
          className={`${spot} btn-fill z-10 inline-flex size-12 items-center justify-center rounded-full bg-dtx text-dk transition-colors [--fill:var(--color-ac)] hover:text-on`}
        >
          <span ref={barsRef} aria-hidden="true" className="relative flex size-5 items-center justify-center">
            <span className={bar} style={{ transform: "rotate(45deg)" }} />
            <span className={bar} style={{ transform: "rotate(-45deg)" }} />
          </span>
        </button>

        <div ref={backdropRef} aria-hidden="true" onClick={closeMenu} className="absolute inset-0 bg-black/60" />

        <div ref={panelRef} className="absolute inset-y-0 right-0 flex w-full flex-col bg-dk md:w-[min(620px,52vw)]">
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pt-28 pb-10 sm:px-10 lg:px-14">
            <p className="eyebrow mb-4 text-xs text-dmu">Menu</p>
            <nav aria-label="Menu">
              <ul ref={itemsRef} className="border-t border-dline">
                {site.nav.map((link, i) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={go(link.href)}
                      className="block overflow-hidden border-b border-dline py-4 text-[clamp(36px,5vw,56px)] leading-[1.1] font-semibold tracking-[-0.04em] transition-colors hover:text-acd"
                    >
                      {/* Rises into view from the link's clipped bottom edge as the menu opens */}
                      <span data-rise className="flex items-baseline gap-5">
                        <span className="w-6 font-mono text-xs tracking-[0.14em] text-acd">{String(i + 1).padStart(2, "0")}</span>
                        <Roll hover={<span className="accent-serif">{link.label}</span>}>{link.label}</Roll>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div ref={metaRef} className="mt-auto grid gap-8 pt-12 sm:grid-cols-2">
              <div>
                <p className="mb-3 font-mono text-xs tracking-[0.14em] text-dmu uppercase">Socials</p>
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
              <div>
                <p className="mb-3 font-mono text-xs tracking-[0.14em] text-dmu uppercase">Say hello</p>
                <a href={`mailto:${site.email}`} className="text-[15px] break-all transition-colors hover:text-acd">
                  {site.email}
                </a>
                <div className="mt-5 flex items-center gap-3">
                  <a
                    href="/resume"
                    className="btn-fill inline-flex min-h-12 items-center rounded-full border border-acd px-5 font-mono text-xs tracking-[0.14em] text-acd uppercase transition-colors [--fill:var(--color-acd)] hover:text-dk"
                  >
                    <Roll>Resume ↗</Roll>
                  </a>
                  <ThemeToggle />
                </div>
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
