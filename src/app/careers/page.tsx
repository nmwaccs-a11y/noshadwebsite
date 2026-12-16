import { PageShell } from "@/components/page-shell";
import { PageHero } from "@/components/sections/page-hero";
import { CareerForm } from "@/components/forms/career-form";
import { Placeholder } from "@/components/ui/placeholder";
import { Eyebrow } from "@/components/ui/button";
import { KineticHeading } from "@/components/motion/kinetic-heading";
import { LineReveal } from "@/components/motion/line-reveal";
import { loadSite } from "@/lib/content-store";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { site, company } = await loadSite();
  return pageMetadata(site.careers.meta, "/careers", company.groupName);
}

type Job = { title: string; location?: string; type?: string; description?: string };

export default async function CareersPage() {
  const { content, site } = await loadSite();
  const c = site.careers;
  const jobs = content.pages.careers.jobs as Job[];
  return (
    <PageShell>
      <PageHero title={c.title} lead={c.lead} crumbs={[{ name: c.title, path: "/careers" }]} />

      <section className="px-5 pb-20 md:px-10 md:pb-28">
        <div className="mx-auto max-w-[1800px]">
          <div data-reveal>
            <Eyebrow className="mb-8">{content.pages.careers.listingHeading}</Eyebrow>
          </div>
          {jobs.length ? (
            <ul className="border-t border-line">
              {jobs.map((j, i) => (
                <li
                  key={j.title}
                  data-reveal
                  style={{ "--ri": i } as React.CSSProperties}
                  className="grid gap-2 border-b border-line py-8 md:grid-cols-[1.5fr_1fr_1fr]"
                >
                  <h2 className="font-display text-4xl">{j.title}</h2>
                  <p className="text-ash-dim">{j.location}</p>
                  <p className="text-ash-dim">{j.type}</p>
                  {j.description && <p className="text-ash-dim md:col-span-3">{j.description}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <div data-reveal className="rounded-[28px] border border-line bg-ink-2 p-8 md:p-12">
              <LineReveal className="max-w-2xl font-display text-3xl leading-tight md:text-4xl">
                {c.emptyState}
              </LineReveal>
              <div data-reveal style={{ "--ri": 2 } as React.CSSProperties}>
                <Placeholder className="mt-8 max-w-xl" what={c.jobsPending} />
              </div>
            </div>
          )}
        </div>
      </section>

      <section aria-label={c.formTitle} className="px-5 pb-28 md:px-10 md:pb-40">
        <div className="mx-auto grid max-w-[1800px] gap-12 md:grid-cols-12">
          <KineticHeading
            text={c.formTitle}
            className="font-display text-6xl md:col-span-4 md:text-8xl"
          />
          <div data-reveal className="md:col-span-8">
            <CareerForm />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
