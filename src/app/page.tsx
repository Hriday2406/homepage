import { site } from "@/content/site";
import { Hero } from "@/components/sections/hero";
import { About } from "@/components/sections/about";
import { Path } from "@/components/sections/path";
import { Ticker, Work } from "@/components/sections/work";
import { Projects } from "@/components/sections/projects";
import { Contact } from "@/components/sections/contact";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: `${site.name.first} ${site.name.last}`,
  url: site.url,
  jobTitle: "Tech Lead",
  worksFor: { "@type": "Organization", name: "RetailOne.ai" },
  address: { "@type": "PostalAddress", addressLocality: "Noida", addressCountry: "IN" },
  sameAs: site.socials.map((s) => s.href),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      <Hero />
      <main id="main">
        <About />
        <Path />
        <Work />
        <Ticker />
        <Projects />
      </main>
      <Contact />
    </>
  );
}
