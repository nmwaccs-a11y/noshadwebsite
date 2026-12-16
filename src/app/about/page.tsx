import { PageShell } from "@/components/page-shell";
import { PageHero } from "@/components/sections/page-hero";
import { Timeline } from "@/components/sections/about/timeline";
import { KineticHeading } from "@/components/motion/kinetic-heading";
import { LineReveal } from "@/components/motion/line-reveal";
import { WireLine } from "@/components/motion/wire-line";
import { ButtonLink, Eyebrow } from "@/components/ui/button";
import { TransitionLink } from "@/components/nav/transition-link";
import { copy } from "@/lib/content";
import { loadSite } from "@/lib/content-store";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { site, company } = await loadSite();
  return pageMetadata(site.about.meta, "/about", company.groupName);
}

export default async function AboutPage() {
  const { applications, content, site } = await loadSite();
  const a = site.about;
  const pd = a.profileDownload;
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

      <section aria-labelledby="profile-title" className="px-5 pb-24 md:px-10 md:pb-32">
        <div className="mx-auto grid max-w-[1800px] items-center gap-12 overflow-hidden rounded-[28px] border border-line bg-ink-2 p-8 md:grid-cols-12 md:p-14">
          {/* A typographic stand-in for the brochure cover: two sheets, the top one tilts on hover. */}
          <a
            href={pd.file}
            download={pd.fileName}
            data-cursor="Download"
            aria-hidden
            tabIndex={-1}
            className="group relative mx-auto block aspect-[3/4] w-full max-w-72 md:col-span-4"
          >
            <span className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl border border-line bg-ink-3 transition-transform duration-700 ease-metal group-hover:translate-x-5 group-hover:translate-y-5" />
            <span className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-line bg-white p-6 text-ash shadow-[0_30px_60px_-24px_rgb(0_0_0_/_0.35)] transition-transform duration-700 ease-metal group-hover:-rotate-3">
              <span className="font-mono text-[10px] tracking-[0.25em] uppercase">
                Noshad Metal Works (Pvt) Ltd
              </span>
              <span>
                <span className="block font-display text-5xl leading-[0.9] tracking-tight">
                  Copper
                  <br />
                  Works
                </span>
                <span className="mt-2 block font-display text-2xl text-copper italic">
                  Since 1976
                </span>
              </span>
              <span className="h-1 w-full bg-[linear-gradient(90deg,var(--oxide),var(--copper),var(--copper-hot))]" />
            </span>
          </a>

          <div className="md:col-span-7 md:col-start-6">
            <Eyebrow className="mb-6">{pd.eyebrow}</Eyebrow>
            <h2
              id="profile-title"
              className="mb-6 font-display text-[clamp(2.4rem,4.6vw,4.6rem)] leading-[0.98]"
            >
              {pd.title}
            </h2>
            <p className="mb-4 max-w-xl text-lg text-ash-dim">{pd.body}</p>
            <p className="mb-10 font-mono text-xs tracking-[0.2em] text-ash-dim uppercase">
              {pd.meta}
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={pd.file} download={pd.fileName} cursor="Download">
                {pd.cta}
              </ButtonLink>
              <ButtonLink href={pd.file} variant="ghost" external cursor="Open">
                {pd.view}
              </ButtonLink>
            </div>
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
