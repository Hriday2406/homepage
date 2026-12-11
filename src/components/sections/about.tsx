import { site } from "@/content/site";
import { Rich } from "@/lib/rich";

export function About() {
  const { about } = site;
  return (
    <section id="about" className="border-t border-ln">
      <div className="mx-auto flex max-w-[1280px] flex-wrap gap-x-16 gap-y-10 px-5 py-[clamp(72px,9vw,140px)] sm:px-8 lg:px-12">
        <div className="min-w-0 flex-[1_1_380px]">
          <p className="eyebrow mb-5 text-act">{about.label}</p>
          <h2 data-split className="text-[clamp(44px,5.4vw,80px)] font-semibold leading-none tracking-[-0.045em] text-ink">
            <Rich text={about.heading} split />
          </h2>
        </div>

        <div data-reveal className="flex min-w-0 flex-[1_1_440px] flex-col gap-[18px] text-[19px] leading-[1.6] text-tx2 lg:pt-11">
          {about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <div className="mt-3.5 flex flex-wrap items-center gap-2 font-mono text-[13px]">
            {about.pipeline.map((step, i) => (
              <span key={step} className="inline-flex items-center gap-2">
                {i > 0 && <span aria-hidden="true" className="text-ar">→</span>}
                <span
                  className={
                    step === about.pipelineHighlight
                      ? "rounded-full border border-ac bg-ac px-3.5 py-2 text-on"
                      : "rounded-full border border-chip px-3.5 py-2 text-tx"
                  }
                >
                  {step}
                </span>
              </span>
            ))}
          </div>
          <p className="font-mono text-[13px] tracking-[0.06em] text-mu">{about.principles.join(" · ")}</p>
        </div>
      </div>
    </section>
  );
}
