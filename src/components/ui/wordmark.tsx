import Image from "next/image";
import styles from "./wordmark.module.css";

export function Wordmark() {
  return (
    <span className={styles.brand}>
      <Image
        src="/copper/noshad-group.png"
        width={192}
        height={128}
        loading="eager"
        alt=""
        className={styles.mark}
      />
      <span className={styles.type}>
        <span className={styles.name}>Noshad</span>
        <span className={styles.subtitle}>Metal Works</span>
      </span>
    </span>
  );
}
