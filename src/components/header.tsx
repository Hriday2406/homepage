"use client";

import { useRef, useState } from "react";
import { site } from "@/content/site";
import { ThemeToggle } from "./theme";

export function Header() {
  const [open, setOpen] = useState(false);
  // A native modal <dialog> sits above everything on the page, keeps keyboard
  // focus inside and closes on Escape, so none of that is done by hand.
  const menuRef = useRef<HTMLDialogElement>(null);
  const openMenu = () => {
    menuRef.current?.showModal();
    setOpen(true);
  };
  const closeMenu = () => menuRef.current?.close();

  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-6 sm:px-8 lg:px-12 lg:py-7">
        <a href="#top" className="inline-flex items-center gap-2 text-lg font-medium text-mu transition-colors hover:text-ink">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <circle cx="12" cy="12" r="9.5" />
            <path d="M14.8 9.4a3.6 3.6 0 1 0 0 5.2" />
          </svg>
          hriday.dev
        </a>

        <div className="flex items-center gap-3">
          <nav
            aria-label="Main"
            className="hidden gap-1 rounded-full border border-navb bg-nav p-1.5 shadow-[0_10px_30px_rgba(17,16,14,0.08)] lg:flex"
          >
            {site.nav.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full px-4 py-2.5 text-[15px] font-medium text-ink transition-colors hover:bg-pg hover:text-act"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <ThemeToggle />
          <button
            type="button"
            onClick={openMenu}
            aria-label="Open menu"
            aria-expanded={open}
            className="inline-flex size-12 items-center justify-center rounded-full bg-ink text-pg lg:hidden"
          >
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M5 9h14M5 15h14" />
            </svg>
          </button>
        </div>
      </div>

      {/* data-lenis-prevent stops smooth scrolling from moving the page behind the menu */}
      <dialog
        ref={menuRef}
        aria-label="Menu"
        data-lenis-prevent
        onClose={() => setOpen(false)}
        className="size-full max-h-none max-w-none flex-col bg-dk px-5 py-6 text-dtx open:flex sm:px-8"
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Close menu"
            className="inline-flex size-12 items-center justify-center rounded-full bg-dtx text-dk"
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <nav aria-label="Menu" className="mt-10 flex flex-col">
          {site.nav.map((link, i) => (
            <a
              key={link.href}
              href={link.href}
              onClick={closeMenu}
              className="flex items-baseline gap-4 border-b border-dline py-4 text-[40px] font-semibold tracking-[-0.04em]"
            >
              <span className="font-mono text-xs tracking-[0.14em] text-acd">{String(i + 1).padStart(2, "0")}</span>
              {link.label}
            </a>
          ))}
          <a href="/resume" className="mt-8 font-mono text-sm uppercase tracking-[0.14em] text-acd">
            Resume ↗
          </a>
        </nav>
      </dialog>
    </header>
  );
}
