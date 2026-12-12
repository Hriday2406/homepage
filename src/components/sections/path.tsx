import { site } from "@/content/site";
import { Rich } from "@/lib/rich";
import { Backdrop, Roll } from "../ui";

export function Path() {
  const { path } = site;
  return (
    <section id="path" className="relative isolate overflow-x-clip bg-dk text-dtx">
      {/* Contour lines, like a trail map, drifting a little slower than the page */}
      <Backdrop className="contours-mask">
        <div data-parallax="0.15" className="contours absolute inset-x-0 -inset-y-[20%]" />
      </Backdrop>
      <div className="mx-auto max-w-[1280px] px-5 pt-[clamp(24px,4vw,64px)] sm:px-8 lg:px-12">
        <p data-reveal className="eyebrow mb-5 text-center text-acd">
          {path.label}
        </p>
        <h2 data-split className="text-center text-[clamp(48px,6vw,88px)] font-semibold leading-none tracking-[-0.045em] text-dhead">
          <Rich text={path.heading} accentClassName="accent-serif text-acd" />
        </h2>

        <div className="relative mt-[clamp(56px,7vw,96px)] pb-10">
          <span aria-hidden="true" data-draw className="absolute top-2 bottom-0 left-4 w-px bg-dtx/30 lg:left-1/2" />

          <ol className="relative">
            {path.entries.map((e, i) => {
              const left = i % 2 === 0;
              const current = !!e.current;
              return (
                <li
                  key={e.title}
                  data-tl-row
                  data-side={left ? "left" : "right"}
                  className={`relative flex justify-end pt-9 lg:pt-0 ${left ? "lg:justify-start" : "lg:justify-end"} ${i > 0 ? "mt-7 lg:-mt-[72px]" : ""}`}
                >
                  {/* The connector grows out from the centre line towards its card */}
                  <span
                    aria-hidden="true"
                    data-tl-connector
                    className={`absolute top-[9px] left-4 h-px w-7 origin-left bg-dtx/40 lg:top-[27px] lg:w-[72px] ${left ? "lg:left-[calc(50%-72px)] lg:origin-right" : "lg:left-1/2"}`}
                  />
                  <span
                    aria-hidden="true"
                    data-tl-dot
                    className={
                      current
                        ? "pulse absolute top-0.5 left-[9px] size-3.5 rounded-full bg-acd lg:top-5 lg:left-1/2 lg:-ml-2 lg:size-4"
                        : "absolute top-1 left-[11px] size-2.5 rounded-full bg-dtx lg:top-[22px] lg:left-1/2 lg:-ml-[5px]"
                    }
                  />
                  <span
                    data-tl-year
                    className={`absolute top-0 left-[50px] font-mono text-xs tracking-[0.1em] lg:top-10 lg:w-20 ${current ? "text-acd" : "text-dmu"} ${left ? "lg:left-[calc(50%-92px)] lg:text-right" : "lg:left-[calc(50%+12px)]"}`}
                  >
                    {e.year}
                  </span>

                  <div
                    data-tl-card
                    className={`w-[calc(100%-44px)] rounded-[22px] border bg-dcard p-6 shadow-[0_24px_60px_rgba(0,0,0,0.35)] transition-[border-color,translate] duration-500 hover:-translate-y-1 hover:border-acd/60 lg:w-[calc(50%-96px)] lg:rounded-[26px] lg:px-9 lg:py-8 ${current ? "border-acd" : "border-dline"} ${left ? "lg:text-right" : ""}`}
                  >
                    <p className="mb-3.5 font-mono text-xs uppercase tracking-[0.16em] text-acd">{e.tag}</p>
                    <h3
                      className={
                        current
                          ? "text-[clamp(34px,3.4vw,46px)] leading-[1.12] font-semibold tracking-[-0.025em] text-acd"
                          : "text-[clamp(24px,2.2vw,30px)] leading-[1.12] font-semibold tracking-[-0.025em] text-dtx"
                      }
                    >
                      {e.title}
                    </h3>
                    <div className="mt-[22px] mb-4 h-px bg-dline" />
                    <p className="font-mono text-[13px] text-dmu">{e.org}</p>
                    {e.note && <p className="mt-2.5 text-[15px] leading-normal text-dnote">{e.note}</p>}
                  </div>
                </li>
              );
            })}
          </ol>

          <div data-reveal className="relative flex pt-14 lg:justify-center">
            <a
              href="#work"
              data-magnetic="0.3"
              className="btn-fill inline-flex items-center gap-2.5 rounded-full border border-acd bg-dk px-[18px] py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-acd transition-colors [--fill:var(--color-acd)] hover:text-dk"
            >
              <Roll>{path.cta}</Roll>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
