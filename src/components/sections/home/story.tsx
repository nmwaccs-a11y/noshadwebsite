import { TransitionLink } from "@/components/nav/transition-link";
import { ProductPhoto } from "@/components/products/product-photo";
import { KineticHeading } from "@/components/motion/kinetic-heading";
import { ButtonLink, Eyebrow } from "@/components/ui/button";
import { loadSite } from "@/lib/content-store";

export async function HomeStory() {
  const { site } = await loadSite();
  const h = site.home;
  return (
    <section id="our-story" className="origin-scene" aria-labelledby="origin-heading">
      <TransitionLink
        href="/about"
        aria-label={h.storyCta}
        className="origin-art"
        data-cursor="Read"
        data-reveal
      >
        <ProductPhoto slug="motor" placement="home.story" />
        <ProductPhoto slug="detail" placement="home.storyDetail" alt="" className="origin-detail" />
      </TransitionLink>
      <div className="origin-copy">
        <Eyebrow>{h.storyEyebrow}</Eyebrow>
        <div id="origin-heading">
          <KineticHeading text={h.storyTitle} accentWords={[3]} className="font-display" />
        </div>
        <p data-reveal>{h.storyBody}</p>
        <div data-reveal>
          <ButtonLink href="/about" cursor="Read">
            {h.storyCta}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
