import Image from "next/image";
import styles from "./AboutBanner.module.scss";

export function AboutBanner() {
  return (
    <div className={styles.banner} aria-hidden="true">
      <Image
        src="/brand/enhanced-studio.jpg"
        alt="Sand Creative Studios"
        fill
        className={styles.banner__photo}
        priority
        sizes="(max-width: 768px) 100vw, 50vw"
      />

      <div className={styles.banner__overlay} />

      <span className={`${styles.banner__corner} ${styles["banner__corner--tl"]}`} />
      <span className={`${styles.banner__corner} ${styles["banner__corner--tr"]}`} />
      <span className={`${styles.banner__corner} ${styles["banner__corner--bl"]}`} />
      <span className={`${styles.banner__corner} ${styles["banner__corner--br"]}`} />

      <div className={styles.banner__body}>
        <Image
          src="/brand/sand-lockup-light.png"
          alt="Sand Creative Studios"
          width={1000}
          height={321}
          className={styles.banner__logo}
          priority
        />
        <div className={styles.banner__rule} />
        <p className={styles.banner__location}>Lagos &middot; Nigeria</p>
      </div>
    </div>
  );
}
