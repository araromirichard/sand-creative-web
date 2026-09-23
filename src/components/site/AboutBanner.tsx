import Image from "next/image";
import styles from "./AboutBanner.module.scss";

const SERVICES = [
  "AV Installation",
  "Photography & Film",
  "Podcast Studio",
  "Digital Billboards",
];

export function AboutBanner() {
  return (
    <div className={styles.banner} aria-hidden="true">
      <span className={`${styles.banner__corner} ${styles["banner__corner--tl"]}`} />
      <span className={`${styles.banner__corner} ${styles["banner__corner--tr"]}`} />
      <span className={`${styles.banner__corner} ${styles["banner__corner--bl"]}`} />
      <span className={`${styles.banner__corner} ${styles["banner__corner--br"]}`} />

      <div className={styles.banner__body}>
        <Image
          src="/brand/sand-mark.svg"
          alt=""
          width={52}
          height={52}
          className={styles.banner__mark}
          priority
        />

        <div className={styles.banner__wordmark}>
          <span className={styles.banner__name}>SAND</span>
          <span className={styles.banner__sub}>Creative Studios</span>
        </div>

        <div className={styles.banner__rule} />

        <ul className={styles.banner__services}>
          {SERVICES.map((s) => (
            <li key={s} className={styles.banner__service}>
              <span className={styles.banner__pip} />
              {s}
            </li>
          ))}
        </ul>

        <div className={styles.banner__rule} />

        <p className={styles.banner__location}>
          Lagos &middot; Nigeria
        </p>
      </div>

      <span className={styles.banner__grain} />
    </div>
  );
}
