import { site } from "@/content/site";
import { Rich } from "@/lib/rich";

export function Path() {
  const { path } = site;
  return (
    <section id="path" className="bg-dk text-dtx">
      <div className="mx-auto max-w-[1280px] px-5 pt-[clamp(80px,9vw,140px)] sm:px-8 lg:px-12">
        <p className="eyebrow mb-5 text-center text-acd">{path.label}</p>
        <h2 data-split className="text-center text-[clamp(48px,6vw,88px)] font-semibold leading-none tracking-[-0.045em] text-dhead">
          <Rich text={path.heading} split accentClassName="accent-serif text-acd" />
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
                  className={`relative flex justify-end pt-9 lg:pt-0 ${left ? "lg:justify-start" : "lg:justify-end"} ${i > 0 ? "mt-7 lg:-mt-[72px]" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-[9px] left-4 h-px w-7 bg-dtx/40 lg:top-[27px] lg:w-[72px] ${left ? "lg:left-[calc(50%-72px)]" : "lg:left-1/2"}`}
                  />
                  <span
                    aria-hidden="true"
                    className={
                      current
                        ? "absolute top-0.5 left-[9px] size-3.5 rounded-full bg-acd shadow-[0_0_0_6px_rgba(255,107,79,0.18)] lg:top-5 lg:left-1/2 lg:-ml-2 lg:size-4 lg:shadow-[0_0_0_8px_rgba(255,107,79,0.18)]"
                        : "absolute top-1 left-[11px] size-2.5 rounded-full bg-dtx lg:top-[22px] lg:left-1/2 lg:-ml-[5px]"
                    }
                  />
                  <span
                    className={`absolute top-0 left-[50px] font-mono text-xs tracking-[0.1em] lg:top-10 lg:w-20 ${current ? "text-acd" : "text-dmu"} ${left ? "lg:left-[calc(50%-92px)] lg:text-right" : "lg:left-[calc(50%+12px)]"}`}
                  >
                    {e.year}
                  </span>

                  <div
                    data-reveal
                    className={`w-[calc(100%-44px)] rounded-[22px] border bg-dcard p-6 shadow-[0_24px_60px_rgba(0,0,0,0.35)] lg:w-[calc(50%-96px)] lg:rounded-[26px] lg:px-9 lg:py-8 ${current ? "border-acd" : "border-dline"} ${left ? "lg:text-right" : ""}`}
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

          <div className="relative flex pt-14 lg:justify-center">
            <a
              href="#work"
              className="inline-flex items-center gap-2.5 rounded-full border border-acd bg-dk px-[18px] py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-acd transition-colors hover:bg-acd hover:text-dk"
            >
              {path.cta}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
