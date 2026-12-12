import type { CSSProperties } from "react";
import { site, workTotal } from "@/content/site";
import { stack } from "@/content/stack";
import { Rich } from "@/lib/rich";
import { fill } from "@/lib/template";

const pad = (n: number) => String(n).padStart(2, "0");

export function Work() {
  const { work } = site;
  const stats = [...work.stats, { value: String(workTotal), label: work.totalLabel }];

  return (
    <section id="work" className="relative bg-pg">
      {/* Carries the timeline's line on into this section */}
      <span aria-hidden="true" data-draw className="absolute top-0 left-9 h-24 w-px bg-ac lg:left-1/2 lg:h-[104px]" />

      {/* The months from intern to Tech Lead, in the left margin, filling as you read down the
          section (data-ruler). It stays in view while the section scrolls past, so it can't
          sit in an overflow-hidden Backdrop. Only where the margin is wide enough for it. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-[calc((100%-1280px)/2+48px)] justify-center min-[1400px]:flex">
        <div
          data-ruler
          className="sticky top-[20vh] flex h-[60vh] flex-col items-center gap-3 font-mono text-[11px] tracking-[0.14em] text-mu uppercase"
        >
          <span>{work.ruler.from}</span>
          <div className="relative w-4 flex-1">
            <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-ink/15" />
            <span data-ruler-fill className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 origin-top bg-ac" style={{ transform: "scaleY(0)" }} />
            {Array.from({ length: work.ruler.months + 1 }, (_, i) => (
              <span
                key={i}
                data-tick
                className="absolute left-1/2 h-px w-2 -translate-x-1/2 bg-ink/25 transition-[width,background-color] duration-300 data-on:w-3.5 data-on:bg-ac"
                style={{ top: `${(i / work.ruler.months) * 100}%` }}
              />
            ))}
          </div>
          <span>{work.ruler.to}</span>
        </div>
      </div>
      <div className="relative mx-auto max-w-[1280px] px-5 pt-[clamp(120px,12vw,180px)] pb-[clamp(56px,6vw,96px)] sm:px-8 lg:px-12">
        <p data-reveal className="eyebrow mb-5 text-center text-act">
          {work.label}
        </p>
        <h2
          data-split
          className="mx-auto max-w-[1000px] text-center text-[clamp(48px,6.4vw,96px)] font-semibold leading-none tracking-[-0.045em] text-ink"
        >
          <Rich text={work.heading} />
        </h2>
        <p data-words className="mx-auto mt-7 max-w-[620px] text-center text-[19px] text-tx2">
          {work.intro}
        </p>

        <dl data-stagger className="mt-16 grid divide-y divide-ln border-y border-ln sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse px-6 py-8 text-center">
              <dt className="mt-3 font-mono text-[13px] uppercase tracking-[0.1em] text-mu">{s.label}</dt>
              <dd className="text-[clamp(64px,7vw,104px)] leading-none font-semibold tracking-[-0.05em] text-ink tabular-nums">
                <span className="sr-only">{s.value}</span>
                <span aria-hidden="true" data-count={s.value}>
                  {s.value}
                </span>
                {"unit" in s && s.unit && <span className="accent-serif text-[0.5em] tracking-normal text-act"> {s.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-6">
          {work.areas.map((area, i) => (
            <div key={area.title} className="flex flex-wrap gap-x-16 gap-y-6 border-b border-ln py-11">
              <div data-reveal className="min-w-0 flex-[1_1_340px]">
                <p className="mb-3 font-mono text-[13px] text-act">
                  {pad(i + 1)} · {fill(work.areaCount, { n: pad(area.items.length) })}
                </p>
                <h3 className="text-[clamp(32px,3.4vw,48px)] leading-[1.05] font-semibold tracking-[-0.035em] text-ink">{area.title}</h3>
                <p className="mt-3 text-mu">{area.summary}</p>
              </div>
              <ul
                data-stagger
                className="grid min-w-0 flex-[999_1_560px] content-start gap-x-8 gap-y-5 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]"
              >
                {area.items.map((item) => (
                  <li
                    key={item.title}
                    className="group border-l-2 border-ac pl-[18px] transition-[border-color,translate] duration-300 hover:translate-x-1 hover:border-ink"
                  >
                    <p className="text-lg leading-[1.3] font-semibold text-ink transition-colors group-hover:text-act">{item.title}</p>
                    <p className="mt-1 text-[15px] leading-normal text-mu">{item.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Seconds for one item to scroll past at normal speed, so a band with more in it isn't faster.
// Icons are narrower than the phrases, so they get less time each.
const WORD_SECONDS = 5.5;
const ICON_SECONDS = 2;
const duration = (seconds: number) => ({ "--marquee-duration": `${seconds}s` }) as CSSProperties;

/** Each band renders three identical copies, so the loop never shows a gap on wide screens. */
const copies = [0, 1, 2];

/**
 * Two bands crossing in an X: what I've built on top, the stack as icons underneath, running
 * the other way. CSS runs them; Motion changes their speed and direction. Each band is wider
 * than the screen, so its ends never show once it's tilted. Hovering a band slows it to a
 * stop, and hovering an icon shows its name (on touch screens the names always show).
 *
 * --rise is how far each band's ends rise and fall from the middle; the tilt is the angle
 * that gives that over the band's half-width (60vw). It grows with the screen, so the X keeps
 * its shape: about 6° on a laptop or wider, up to 8° at 768px, where the 64px floor takes
 * over. Below 768px a cross would need too steep an angle to show the lower band, so the two
 * stack as parallel strips instead. The padding leaves room for the tilted ends, and the
 * background hides the pinned hero beneath.
 */
const tilt = "md:rotate-[atan2(var(--rise),60vw)]";
const tiltBack = "md:-rotate-[atan2(var(--rise),60vw)]";

export function Ticker() {
  return (
    // The quote sits above the X, between the two arms rising towards it at the sides. The
    // setup line is quieter so the point lands on the second; both light up word by word.
    <div className="relative z-10 bg-pg">
      <div className="mx-auto max-w-[1280px] px-5 text-center sm:px-8 lg:px-12">
        <p data-reveal className="eyebrow mb-5 text-act">
          {site.quote.label}
        </p>
        <p data-words className="text-[clamp(28px,3.4vw,56px)] leading-[1.1] tracking-[-0.035em]">
          <span className="block font-medium text-mu">{site.quote.setup}</span>
          <span className="block font-semibold text-ink">
            <Rich text={site.quote.point} />
          </span>
        </p>
      </div>
      <div className="grid overflow-hidden py-8 select-none [--rise:clamp(64px,6vw,130px)] md:py-[calc(var(--rise)*0.85)]">
        <ul className="sr-only" aria-label="Stack">
          {stack.map((s) => (
            <li key={s.name}>{s.name}</li>
          ))}
        </ul>

        {/* Each icon's outline once, which the three copies below reuse, rather than three times over */}
        <svg aria-hidden="true" className="absolute size-0">
          {stack.map(({ icon }) => (
            <symbol key={icon.slug} id={`stack-${icon.slug}`} viewBox="0 0 24 24">
              <path d={icon.path} />
            </symbol>
          ))}
        </svg>

        <div aria-hidden="true" className={`-mx-[10%] -rotate-2 self-center overflow-hidden bg-ac text-on md:[grid-area:1/1] ${tilt}`}>
          <div data-marquee="-1" className="marquee flex w-max will-change-transform" style={duration(stack.length * ICON_SECONDS)}>
            {copies.map((copy) => (
              <span key={copy} className="flex">
                {stack.map(({ name, icon }) => (
                  <span key={name} className="group relative flex h-[72px] w-24 items-center justify-center sm:h-[88px] sm:w-28">
                    <svg className="size-7 fill-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2.5 sm:size-8 [@media(hover:none)]:-translate-y-2.5">
                      <use href={`#stack-${icon.slug}`} />
                    </svg>
                    <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-[0.12em] whitespace-nowrap uppercase opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:bottom-3 sm:text-[11px] [@media(hover:none)]:opacity-100">
                      {name}
                    </span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>

        <div
          aria-hidden="true"
          className={`-mx-[10%] -rotate-2 self-center overflow-hidden bg-tkbg py-[22px] text-tktx shadow-[0_24px_50px_-24px_rgba(0,0,0,0.6)] md:[grid-area:1/1] ${tiltBack}`}
        >
          <div
            data-marquee
            className="marquee flex w-max whitespace-nowrap text-[clamp(24px,2.6vw,36px)] font-medium tracking-[-0.02em] will-change-transform"
            style={duration(site.ticker.length * WORD_SECONDS)}
          >
            {copies.map((copy) => (
              <span key={copy} className="flex items-center">
                {site.ticker.map((t) => (
                  <span key={t} className="flex items-center">
                    <span className="px-6">{t}</span>
                    <span className="accent-serif text-acd">✦</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
