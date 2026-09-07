import Image from "next/image";
import styles from "./Wordmark.module.scss";

/**
 * Official SAND Creative Studios lockup, theme-aware. Both files are the
 * real brand artwork (gradient "A" mark + wordmark); CSS shows the right
 * one for the active theme so it swaps with no flash.
 *   light theme → black lockup   ·   dark theme → white lockup
 */
export function Wordmark({ height = 40, priority = false }: { height?: number; priority?: boolean }) {
  const wLight = Math.round(height * (1000 / 321));
  const wDark = Math.round(height * (1000 / 320));
  return (
    <span className={styles.wordmark} style={{ height }}>
      <Image
        src="/brand/sand-lockup-dark.png"
        alt="SAND Creative Studios"
        width={wLight}
        height={height}
        priority={priority}
        className={`${styles.wordmark__img} ${styles["wordmark__img--light"]}`}
        sizes={`${wLight}px`}
      />
      <Image
        src="/brand/sand-lockup-light.png"
        alt="SAND Creative Studios"
        width={wDark}
        height={height}
        priority={priority}
        className={`${styles.wordmark__img} ${styles["wordmark__img--dark"]}`}
        sizes={`${wDark}px`}
      />
    </span>
  );
}
