"use client";

import Image from "next/image";
import { useWebsiteContent } from "@/components/providers/website-content";
import type { ImageSlot } from "@/lib/media";
import styles from "./wordmark.module.css";

/** Header brand. The logo image can be replaced or removed in /admin (media.logo). */
export function Wordmark() {
  const { content } = useWebsiteContent();
  const logo = (content as { media?: { logo?: ImageSlot } }).media?.logo;
  return (
    <span className={styles.brand}>
      {logo?.removed ? null : logo?.src ? (
        // eslint-disable-next-line @next/next/no-img-element -- uploaded logo
        <img
          src={logo.src.replace(/-2400\.webp$/, "-640.webp")}
          width={logo.width || 192}
          height={logo.height || 128}
          alt=""
          className={styles.mark}
        />
      ) : (
        <Image
          src="/copper/noshad-group.png"
          width={192}
          height={128}
          loading="eager"
          alt=""
          className={styles.mark}
        />
      )}
      <span className={styles.type}>
        <span className={styles.name}>Noshad</span>
        <span className={styles.subtitle}>Metal Works</span>
      </span>
    </span>
  );
}
