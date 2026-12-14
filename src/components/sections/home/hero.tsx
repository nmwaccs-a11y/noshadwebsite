import { ProductPhoto } from "@/components/products/product-photo";
import { ButtonLink } from "@/components/ui/button";
import { site } from "@/lib/content";

export function HomeHero() {
  const h = site.home;
  return (
    <section className="cover">
      <div className="cover-copy">
        <p className="cover-label">{h.heroEyebrow}</p>
        <h1>
          {h.heroTitle.split(" ").map((word) => (
            <span key={word}>{word} </span>
          ))}
        </h1>
        <p className="signature">{h.heroDate}</p>
        <p className="cover-lead">{h.heroLead}</p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/products" cursor="View">
            {h.heroCtaPrimary}
          </ButtonLink>
          <ButtonLink href="/contact" variant="ghost" cursor="Quote">
            {h.heroCtaSecondary}
          </ButtonLink>
        </div>
      </div>
      <ProductPhoto
        slug="motor"
        className="cover-photo"
        sizes="(max-width: 850px) 150vw, 90vw"
        eager
      />
    </section>
  );
}
