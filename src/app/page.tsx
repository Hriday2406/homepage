import { site } from "@/content/site";
import { Hero } from "@/components/sections/hero";
import { About } from "@/components/sections/about";
import { Path } from "@/components/sections/path";
import { Ticker, Work } from "@/components/sections/work";
import { Projects } from "@/components/sections/projects";
import { Contact } from "@/components/sections/contact";
import { Menu } from "@/components/menu";
import { Curve } from "@/components/ui";

// Static, rebuilt at most once a day (on the first visit after that) so the contributions
// grid in About stays current.
export const revalidate = 86400;

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: `${site.name.first} ${site.name.last}`,
  url: site.url,
  jobTitle: site.job.title,
  worksFor: { "@type": "Organization", name: site.job.company },
  address: { "@type": "PostalAddress", addressLocality: site.location.city, addressCountry: site.location.countryCode },
  sameAs: site.socials.map((s) => s.href),
};

// With motion on, the hero stays pinned underneath and the rest of the page slides
// over it, so everything after it sits above it (z-10) on its own background. <main>
// is one level higher still, so a project preview hanging below the last row is drawn
// over the curve and the footer rather than tucked under them.
export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      <Hero />
      <Menu />
      <main id="main" className="relative z-20">
        <About />
        <Curve curve="fill-pg" base="bg-dk" />
        <Path />
        <Work />
        <Ticker />
        <Projects />
      </main>
      {/* No base colour: the footer runs up behind this curve, so its background shows round the bulge */}
      <Curve curve="fill-pg" base="bg-transparent" />
      <Contact />
    </>
  );
}
