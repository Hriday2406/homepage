import { site } from "@/content/site";
import { getContributions } from "@/lib/contributions";
import { Rich } from "@/lib/rich";
import { Contributions } from "./contributions";

export async function About() {
  const { about } = site;
  // null when there's no GitHub token or the fetch failed during a build: the grid is left out.
  const contributions = await getContributions();
  return (
    // A rounded sheet that slides up over the pinned hero.
    <section
      id="about"
      className="relative rounded-t-[28px] border-t border-ln bg-pg shadow-[0_-30px_60px_-30px_rgba(0,0,0,0.35)] lg:rounded-t-[44px]"
    >
      <div className="mx-auto flex max-w-[1280px] flex-wrap gap-x-16 gap-y-10 px-5 py-[clamp(72px,9vw,140px)] sm:px-8 lg:px-12">
        <div className="min-w-0 flex-[1_1_380px]">
          <p data-reveal className="eyebrow mb-5 text-act">
            {about.label}
          </p>
          <h2 data-split className="text-[clamp(44px,5.4vw,80px)] font-semibold leading-none tracking-[-0.045em] text-ink">
            <Rich text={about.heading} />
          </h2>
        </div>

        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-[18px] text-[19px] leading-[1.6] text-tx2 lg:pt-11">
          {about.paragraphs.map((p) => (
            <p key={p} data-words>
              {p}
            </p>
          ))}
          {/* Steps light up in order, like a request moving through the pipeline */}
          <div data-stagger className="mt-3.5 flex flex-wrap items-center gap-2 font-mono text-[13px]">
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
          <p data-reveal className="font-mono text-[13px] tracking-[0.06em] text-mu">
            {about.principles.join(" · ")}
          </p>
        </div>

        {contributions && <Contributions data={contributions} />}
      </div>
    </section>
  );
}
