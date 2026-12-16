"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { ProductPhoto } from "@/components/products/product-photo";
import { ButtonLink, Eyebrow } from "@/components/ui/button";
import { KineticHeading } from "@/components/motion/kinetic-heading";
import { useWebsiteContent } from "@/components/providers/website-content";

export function HomeProcess() {
  const { site } = useWebsiteContent();
  const [selected, setCurrent] = useState<number | null>(null);
  const current = selected ?? 0;
  const m = site.manufacturing;
  return (
    <section className="works-tour" aria-labelledby="tour-heading">
      <div className="tour-top">
        <div>
          <Eyebrow>{m.title}</Eyebrow>
          <div id="tour-heading">
            <KineticHeading
              className="font-display"
              text={site.home.processTitle}
              accentWords={[2]}
            />
          </div>
        </div>
        <ButtonLink href="/manufacturing" variant="ghost">
          {site.home.processCta}
        </ButtonLink>
      </div>
      <div className="tour-grid">
        <div>
          {m.steps.map(({ key, title, summary }, i) => (
            <div key={key} className="tour-row">
              <button
                id={"tour-" + key}
                aria-expanded={current === i}
                aria-controls={"info-" + key}
                aria-disabled={current === i}
                onClick={() => setCurrent(i)}
              >
                <small>0{i + 1}</small>
                {title}
                <Plus aria-hidden />
              </button>
              <div id={"info-" + key} aria-hidden={current !== i}>
                <p>{summary}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="tour-photo">
          <ProductPhoto
            key={current}
            slug={m.steps[current].image}
            placement={"steps." + m.steps[current].key}
            className={selected === null ? "" : "tour-arrive"}
          />
        </div>
      </div>
    </section>
  );
}
