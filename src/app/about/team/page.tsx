import { PageShell } from "@/components/page-shell";
import { PageHero } from "@/components/sections/page-hero";
import { Placeholder } from "@/components/ui/placeholder";
import { loadSite } from "@/lib/content-store";
import { pageMetadata } from "@/lib/seo";
import { uploadSrcSet } from "@/lib/media";

export async function generateMetadata() {
  const { site, company } = await loadSite();
  return pageMetadata(site.team.meta, "/about/team", company.groupName);
}

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

export default async function TeamPage() {
  const { content, site } = await loadSite();
  const t = content.pages.team;
  return (
    <PageShell>
      <PageHero
        title={t.heading}
        lead={site.team.lead}
        crumbs={[
          { name: site.about.title, path: "/about" },
          { name: t.heading, path: "/about/team" },
        ]}
        accentWords={[1]}
      />
      <section className="px-5 pb-28 md:px-10 md:pb-40">
        <div className="mx-auto max-w-[1800px]">
          <div data-reveal>
            <Placeholder what={site.team.portraitsPending} className="mb-10 max-w-xl" />
          </div>
          <ul className="team-grid grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {t.members.map((m, i) => (
              <li
                key={m.name}
                data-reveal
                style={{ "--ri": i % 3 } as React.CSSProperties}
                className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[28px] border border-line bg-ink-2 p-7 transition-colors duration-500 hover:border-copper/60"
              >
                <span className="relative z-10 font-mono text-xs text-ash-dim">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {m.photo.src && !m.photo.removed ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element -- photo uploaded in /admin */}
                    <img
                      src={m.photo.src}
                      srcSet={uploadSrcSet(m.photo.src)}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      width={m.photo.width || 1200}
                      height={m.photo.height || 1500}
                      loading="lazy"
                      decoding="async"
                      alt={m.photo.alt || m.name}
                      className="absolute inset-0 size-full object-cover"
                    />
                    <span
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent"
                    />
                  </>
                ) : (
                  <span
                    aria-hidden
                    className="absolute inset-0 grid place-items-center font-display text-[8rem] leading-none text-ink-3 transition-colors duration-700 group-hover:text-copper/30"
                  >
                    {initials(m.name)}
                  </span>
                )}
                <div className="relative">
                  <h2 className="font-display text-4xl leading-none">{m.name}</h2>
                  <p className="mt-3 text-sm text-ash-dim">{m.role}</p>
                </div>
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(70%_60%_at_50%_100%,rgb(217_135_78_/_0.2),transparent_70%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
