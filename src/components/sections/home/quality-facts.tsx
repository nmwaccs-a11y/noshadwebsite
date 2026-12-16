import { ProductPhoto } from "@/components/products/product-photo";
import { KineticHeading } from "@/components/motion/kinetic-heading";
import { LineReveal } from "@/components/motion/line-reveal";
import { CountUp } from "@/components/motion/count-up";
import { ButtonLink, Eyebrow } from "@/components/ui/button";
import { loadSite } from "@/lib/content-store";

export async function HomeQuality() {
  const { site } = await loadSite();
  const h = site.home;
  return (
    <section className="quality-scene relative overflow-hidden px-5 py-28 md:px-10 md:py-40">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-1/4 right-[-20%] size-[70vw] rounded-full bg-[radial-gradient(circle,rgb(111_174_155_/_0.12),transparent_65%)]"
      />
      <div className="relative mx-auto grid max-w-[1800px] gap-10 md:grid-cols-12">
        <ProductPhoto
          slug="portrait"
          placement="home.quality"
          sizes="(max-width: 767px) 90vw, 32vw"
          className="quality-photo md:col-span-4"
        />
        <Eyebrow className="sr-only">{h.qualityEyebrow}</Eyebrow>
        <div className="self-center md:col-span-8 md:col-start-5">
          <KineticHeading
            text={h.qualityTitle}
            accentWords={[2]}
            className="mb-8 font-display text-[clamp(3rem,8vw,8rem)] leading-[0.9] [&_.text-copper-sheen]:not-italic"
          />
          <LineReveal className="mb-10 max-w-xl text-xl text-ash-dim md:text-2xl">
            {h.qualityBody}
          </LineReveal>
          <ButtonLink href="/manufacturing" variant="ghost" cursor="View">
            {h.qualityCta}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/** Count-ups use only the real figures listed in content `facts`. */
export async function HomeFacts() {
  const { facts, site } = await loadSite();
  return (
    <section aria-labelledby="facts-title" className="px-5 pb-28 md:px-10 md:pb-40">
      <div className="mx-auto max-w-[1800px]">
        <h2 id="facts-title" className="sr-only">
          {site.home.factsTitle}
        </h2>
        <dl className="grid grid-cols-2 border-t border-line md:grid-cols-4">
          {facts.map((f, i) => (
            <div
              key={f.label}
              className={`flex flex-col-reverse justify-end border-b border-line py-8 md:border-b-0 md:py-10 ${i % 2 ? "pl-5" : "pr-5"} md:px-6 md:first:pl-0 ${i ? "md:border-l" : ""}`}
            >
              <dt className="mt-3 max-w-[20ch] text-sm text-ash-dim">{f.label}</dt>
              <dd className="font-display text-[clamp(3.5rem,7vw,7rem)] leading-none text-copper">
                <CountUp value={f.value} isYear={f.value > 1900} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export async function InstitutionQuote() {
  const { site } = await loadSite();
  return (
    <section className="px-5 pb-32 md:px-10 md:pb-48">
      <figure className="mx-auto max-w-[1400px] text-center">
        <span
          aria-hidden
          className="mx-auto mb-10 block h-16 w-px bg-gradient-to-b from-transparent to-copper"
        />
        <KineticHeading
          as="blockquote"
          text={site.home.institutionQuote}
          accentWords={[3]}
          className="font-display text-[clamp(2.4rem,5.5vw,5.5rem)] leading-[1]"
        />
      </figure>
    </section>
  );
}
