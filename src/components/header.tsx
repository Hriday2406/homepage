import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { ThemeToggle } from "./theme";
import { Roll } from "./ui";

const delay = (s: number) => ({ "--delay": `${s}s` }) as CSSProperties;

/** The bar at the top of the hero. It slides away on scroll and the floating menu button (menu.tsx) takes over. */
export function Header() {
  return (
    <header data-header className="absolute inset-x-0 top-0 z-30">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-6 sm:px-8 lg:px-12 lg:py-7">
        <a
          href="#top"
          data-magnetic="0.3"
          className="drop inline-flex items-center gap-2 text-lg font-medium text-mu transition-colors hover:text-ink"
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <circle cx="12" cy="12" r="9.5" />
            <path d="M14.8 9.4a3.6 3.6 0 1 0 0 5.2" />
          </svg>
          {/* The domain, rolling up to the full name on hover */}
          <Roll className="whitespace-nowrap" hover={`${site.name.first} ${site.name.last}`.toLowerCase()}>
            {new URL(site.url).host}
          </Roll>
        </a>

        <div className="flex items-center gap-3">
          <nav
            aria-label="Main"
            className="drop hidden gap-1 rounded-full border border-navb bg-nav p-1.5 shadow-[0_10px_30px_rgba(17,16,14,0.08)] lg:flex"
            style={delay(0.18)}
          >
            {site.nav.map((link) => (
              <a
                key={link.href}
                href={link.href}
                data-magnetic="0.25"
                className="rounded-full px-4 py-2.5 text-[15px] font-medium text-ink transition-colors hover:bg-pg hover:text-act"
              >
                <Roll>{link.label}</Roll>
              </a>
            ))}
          </nav>
          <span className="drop" style={delay(0.26)}>
            <ThemeToggle />
          </span>
          {/* Room for the floating menu button, which sits here on phones */}
          <span aria-hidden="true" className="size-12 lg:hidden" />
        </div>
      </div>
    </header>
  );
}
