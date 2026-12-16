import { PageShell } from "@/components/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { KineticHeading } from "@/components/motion/kinetic-heading";
import { loadSite } from "@/lib/content-store";

export async function generateMetadata() {
  const { site } = await loadSite();
  return site.notFound.meta;
}

export default async function NotFound() {
  const { site } = await loadSite();
  const n = site.notFound;
  return (
    <PageShell>
      <section className="flex min-h-[80svh] flex-col justify-center px-5 pt-32 md:px-10">
        <p className="mb-6 font-mono text-xs tracking-[0.25em] text-ash-dim uppercase">
          {n.eyebrow}
        </p>
        <KineticHeading
          as="h1"
          immediate
          text={n.title}
          accentWords={[3]}
          className="mb-8 max-w-[14ch] font-display text-[clamp(3.4rem,9vw,9rem)] leading-[0.9]"
        />
        <p className="mb-10 max-w-md text-lg text-ash-dim">{n.body}</p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/">{n.home}</ButtonLink>
          <ButtonLink href="/products" variant="ghost">
            {n.products}
          </ButtonLink>
        </div>
      </section>
    </PageShell>
  );
}
