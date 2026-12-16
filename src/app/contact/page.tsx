import { Suspense } from "react";
import { MessageCircle } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { PageHero } from "@/components/sections/page-hero";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { MapFacade } from "@/components/contact/map-facade";
import { Placeholder } from "@/components/ui/placeholder";
import { Magnetic } from "@/components/motion/magnetic";
import { Eyebrow } from "@/components/ui/button";
import { loadSite } from "@/lib/content-store";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { site, company } = await loadSite();
  return pageMetadata(site.contact.meta, "/contact", company.groupName);
}

export default async function ContactPage() {
  const { company, emails, map, mapsLink, phones, showPlaceholders, site, whatsappUrl } =
    await loadSite();
  const c = site.contact;
  return (
    <PageShell>
      <PageHero
        title={c.title}
        lead={c.lead}
        crumbs={[{ name: "Contact", path: "/contact" }]}
        accentWords={[2]}
      />

      <section className="px-5 pb-28 md:px-10 md:pb-40">
        <div className="mx-auto grid max-w-[1800px] gap-16 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-7">
            {/* Reads ?product= to preselect, so it renders inside Suspense. */}
            <Suspense fallback={null}>
              <EnquiryForm />
            </Suspense>
          </div>

          <aside className="space-y-10 lg:col-span-4 lg:col-start-9">
            <div data-reveal style={{ "--ri": 1 } as React.CSSProperties}>
              <Eyebrow className="mb-4">{c.labels.visit}</Eyebrow>
              <address className="text-lg not-italic">
                {company.legalEntity}
                <br />
                {company.location.addressVariants[1]}
              </address>
            </div>
            <div data-reveal style={{ "--ri": 2 } as React.CSSProperties}>
              <Eyebrow className="mb-4">{c.labels.call}</Eyebrow>
              <ul className="space-y-1 text-lg">
                {phones.map((p) => (
                  <li key={p.value}>
                    <a href={`tel:${p.value}`} className="link-wire">
                      {p.display}
                    </a>{" "}
                    <span className="text-sm text-ash-dim">· {p.label}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div data-reveal style={{ "--ri": 3 } as React.CSSProperties}>
              <Eyebrow className="mb-4">{c.labels.write}</Eyebrow>
              <ul className="space-y-1 text-lg">
                {emails.map((e) => (
                  <li key={e}>
                    <a href={`mailto:${e}`} className="link-wire break-all">
                      {e}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            {(site.settings.whatsapp.confirmed || showPlaceholders) && (
              <div data-reveal style={{ "--ri": 4 } as React.CSSProperties}>
                <Magnetic>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-14 items-center gap-3 rounded-full bg-[#1f8f55] px-6 font-medium text-white transition-colors hover:bg-[#25a865]"
                  >
                    <MessageCircle size={20} aria-hidden /> {c.whatsappCta}
                  </a>
                </Magnetic>
                {!site.settings.whatsapp.confirmed && (
                  <Placeholder className="mt-4" what={c.whatsappPending} />
                )}
              </div>
            )}
            <div data-reveal style={{ "--ri": 4 } as React.CSSProperties}>
              <Placeholder what={c.hoursPending} />
            </div>
            <div data-reveal style={{ "--ri": 5 } as React.CSSProperties}>
              <MapFacade
                embed={map.googleMapsEmbed}
                link={mapsLink}
                lat={map.lat}
                lng={map.lng}
                loadLabel={c.mapLoad}
                openLabel={c.mapOpen}
              />
            </div>
          </aside>
        </div>
      </section>
    </PageShell>
  );
}
