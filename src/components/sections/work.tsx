import { site } from "@/content/site";
import { Rich } from "@/lib/rich";

const pad = (n: number) => String(n).padStart(2, "0");

export function Work() {
  const { work } = site;
  const total = work.areas.reduce((sum, a) => sum + a.items.length, 0);
  const stats = [...work.stats, { value: String(total), label: work.totalLabel }];

  return (
    <section id="work" className="relative border-b border-ln bg-pg">
      {/* Carries the timeline's line on into this section */}
      <span aria-hidden="true" data-draw className="absolute top-0 left-9 h-24 w-px bg-ac lg:left-1/2 lg:h-[104px]" />
      <div className="relative mx-auto max-w-[1280px] px-5 pt-[clamp(120px,12vw,180px)] pb-[clamp(72px,9vw,140px)] sm:px-8 lg:px-12">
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
                  {pad(i + 1)} · {pad(area.items.length)} items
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

/** Three identical copies, so the loop never shows a gap on wide screens. CSS runs it; Motion changes its speed and direction. */
export function Ticker() {
  const items = site.ticker;
  return (
    <div aria-hidden="true" className="relative z-10 overflow-hidden bg-tkbg py-[22px] text-tktx select-none">
      <div data-marquee className="marquee flex w-max whitespace-nowrap text-[clamp(24px,2.6vw,36px)] font-medium tracking-[-0.02em] will-change-transform">
        {[0, 1, 2].map((copy) => (
          <span key={copy} className="flex items-center">
            {items.map((t) => (
              <span key={t} className="flex items-center">
                <span className="px-6">{t}</span>
                <span className="accent-serif text-acd">✦</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
