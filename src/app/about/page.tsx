import { PageShell } from "@/components/page-shell";
import { PageHero } from "@/components/sections/page-hero";
import { Timeline } from "@/components/sections/about/timeline";
import { KineticHeading } from "@/components/motion/kinetic-heading";
import { LineReveal } from "@/components/motion/line-reveal";
import { WireLine } from "@/components/motion/wire-line";
import { ButtonLink, Eyebrow } from "@/components/ui/button";
import { TransitionLink } from "@/components/nav/transition-link";
import { applications, content, copy, site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(site.about.meta, "/about");

export default function AboutPage() {
  const a = site.about;
  const [origin, uses, quality, promise] = content.pages.profile.paragraphs;
  return (
    <PageShell>
      <PageHero
        title={a.title}
        lead={a.lead}
        crumbs={[{ name: a.title, path: "/about" }]}
        accentWords={[1]}
      />

      <section className="px-5 pb-24 md:px-10 md:pb-32">
        <div className="mx-auto grid max-w-[1800px] gap-10 md:grid-cols-12">
          <Eyebrow className="md:col-span-3 md:pt-3">{content.pages.profile.heading}</Eyebrow>
          <div className="space-y-8 md:col-span-8 md:col-start-5">
            <LineReveal className="font-display text-[clamp(1.8rem,3.4vw,3.2rem)] leading-[1.1]">
              {copy(origin)}
            </LineReveal>
            <LineReveal className="max-w-2xl text-lg text-ash-dim md:text-xl">
              {copy(quality)}
            </LineReveal>
            <LineReveal className="max-w-2xl text-lg text-ash-dim md:text-xl">
              {copy(promise)}
            </LineReveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="timeline-title" className="border-y border-line py-20 md:py-28">
        <h2 id="timeline-title" className="mb-4 px-5 font-display text-5xl md:px-10 md:text-7xl">
          {a.timelineTitle}
        </h2>
        <Timeline items={a.timeline} hint={a.timelineHint} pending={a.timelinePending} />
      </section>

      <section className="px-5 py-24 md:px-10 md:py-36">
        <div className="mx-auto max-w-[1800px]">
          <KineticHeading
            text={a.applicationsTitle}
            accentWords={[3]}
            className="mb-6 font-display text-[clamp(2.8rem,6vw,6rem)] leading-[0.95]"
          />
          <p className="mb-14 max-w-2xl text-lg text-ash-dim">{copy(uses)}</p>
          <ol className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-5">
            {applications.map((app, i) => (
              <li
                key={app}
                className="group relative border-b border-line py-6 pr-4 transition-colors duration-500 hover:text-copper sm:odd:pr-6 lg:border-r lg:px-5 lg:py-10 lg:[&:nth-child(5n)]:border-r-0"
              >
                <span className="mb-3 block font-mono text-xs text-ash-dim">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-2xl leading-tight md:text-3xl">{app}</span>
                <span
                  aria-hidden
                  className="absolute bottom-0 left-0 h-px w-0 bg-copper transition-[width] duration-700 ease-metal group-hover:w-full"
                />
              </li>
            ))}
          </ol>
        </div>
      </section>

      <WireLine />

      <section className="px-5 pb-28 md:px-10 md:pb-40">
        <div className="mx-auto grid max-w-[1800px] gap-6 md:grid-cols-2">
          {site.navSecondary.map((l, i) => (
            <TransitionLink
              key={l.href}
              href={l.href}
              data-cursor="Read"
              className="group relative flex min-h-64 flex-col justify-between overflow-hidden rounded-[28px] border border-line bg-ink-2 p-8 transition-colors duration-500 hover:border-copper/60 md:min-h-80 md:p-10"
            >
              <span className="font-mono text-xs text-ash-dim">0{i + 1}</span>
              <span className="font-display text-5xl transition-transform duration-700 ease-metal group-hover:translate-x-3 md:text-7xl">
                {l.label}
              </span>
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(60%_60%_at_50%_100%,rgb(217_135_78_/_0.2),transparent_70%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100"
              />
            </TransitionLink>
          ))}
        </div>
        <div className="mx-auto mt-16 flex max-w-[1800px] justify-center">
          <ButtonLink href="/products" cursor="View">
            {site.home.heroCtaPrimary}
          </ButtonLink>
        </div>
      </section>
    </PageShell>
  );
}
