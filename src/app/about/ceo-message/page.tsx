import { PageShell } from "@/components/page-shell";
import { PageHero } from "@/components/sections/page-hero";
import { LineReveal } from "@/components/motion/line-reveal";
import { KineticHeading } from "@/components/motion/kinetic-heading";
import { Placeholder } from "@/components/ui/placeholder";
import { ButtonLink } from "@/components/ui/button";
import { copy } from "@/lib/content";
import { loadSite } from "@/lib/content-store";
import { pageMetadata } from "@/lib/seo";
import { uploadSrcSet } from "@/lib/media";

export async function generateMetadata() {
  const { site, company } = await loadSite();
  return pageMetadata(site.ceo.meta, "/about/ceo-message", company.groupName);
}

export default async function CeoMessagePage() {
  const { content, site } = await loadSite();
  const c = content.pages.ceoMessage;
  // Uploaded in /admin (media.ceoPortrait); until then a monogram stands in.
  const portrait = content.media.ceoPortrait;
  const hasPortrait = Boolean(portrait.src && !portrait.removed);
  const initials = c.author.name
    .split(" ")
    .filter((w) => w !== "Haji")
    .map((w) => w[0])
    .join("");
  return (
    <PageShell>
      <PageHero
        title={c.heading}
        crumbs={[
          { name: site.about.title, path: "/about" },
          { name: c.heading, path: "/about/ceo-message" },
        ]}
        accentWords={[1]}
      />

      <section className="px-5 pb-24 md:px-10">
        <div className="mx-auto max-w-[1800px]">
          <KineticHeading
            as="p"
            text={copy(c.tagline)}
            accentWords={[3, 4]}
            className="max-w-[22ch] font-display text-[clamp(2.2rem,4.8vw,4.6rem)] leading-[1.02]"
          />
        </div>
      </section>

      <section className="px-5 pb-28 md:px-10 md:pb-40">
        <div className="mx-auto grid max-w-[1800px] gap-14 md:grid-cols-12">
          <aside className="md:sticky md:top-28 md:col-span-4 md:self-start">
            <div className="relative mb-6 grid aspect-[4/5] place-items-center overflow-hidden rounded-[28px] border border-line bg-ink-2">
              {hasPortrait && (
                // eslint-disable-next-line @next/next/no-img-element -- portrait uploaded in /admin
                <img
                  src={portrait.src}
                  srcSet={uploadSrcSet(portrait.src)}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  width={portrait.width || 1200}
                  height={portrait.height || 1500}
                  alt={portrait.alt || c.author.name}
                  className="absolute inset-0 size-full object-cover"
                />
              )}
              <span
                hidden={hasPortrait}
                aria-hidden
                className="text-copper-sheen font-display text-[9rem] leading-none italic"
              >
                {initials}
              </span>
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(60%_70%_at_50%_100%,rgb(217_135_78_/_0.25),transparent_70%)]"
              />
            </div>
            {!hasPortrait && (
              <Placeholder what={c.portraitNote.replace("NEEDS_CLIENT_INPUT — ", "")} />
            )}
          </aside>

          <article className="space-y-7 text-lg leading-relaxed text-ash-dim md:col-span-7 md:col-start-6 md:text-xl">
            {c.paragraphs.map((p, i) => (
              <LineReveal key={i} className={i === 0 ? "text-ash" : undefined}>
                {copy(p)}
              </LineReveal>
            ))}
            <footer className="border-t border-line pt-8 text-base">
              <p className="mb-6 text-ash">{copy(c.signOff)}</p>
              <p className="font-display text-4xl text-ash not-italic">{c.author.name}</p>
              <p className="mt-2">{c.author.title}</p>
              <p>{c.author.organisation}</p>
            </footer>
            <div className="pt-6">
              <ButtonLink href="/about/team" variant="ghost">
                {site.ceo.meetTeam}
              </ButtonLink>
            </div>
          </article>
        </div>
      </section>
    </PageShell>
  );
}
