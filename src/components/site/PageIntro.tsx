import type { ReactNode } from "react";
import { TextReveal } from "@/components/motion/TextReveal";
import styles from "./PageIntro.module.scss";

type Segment = string | { text: string; italic?: boolean };

export function PageIntro({
  eyebrow,
  title,
  lede,
  align = "split",
}: {
  eyebrow?: ReactNode;
  title: Segment[];
  lede?: ReactNode;
  align?: "split" | "center";
}) {
  return (
    <header className={`shell ${styles.intro} ${styles[`intro--${align}`]}`}>
      {eyebrow && <div className={`kicker ${styles.intro__eyebrow}`}>{eyebrow}</div>}
      <TextReveal as="h1" className={`serif ${styles.intro__title}`} segments={title} />
      {lede && <p className={styles.intro__lede}>{lede}</p>}
    </header>
  );
}
