import type { CSSProperties, ElementType } from "react";
import styles from "./TextReveal.module.scss";

type Segment = string | { text: string; italic?: boolean; accent?: boolean };

/**
 * Word-by-word rise-in reveal for display headings — pure CSS so it is
 * fully reliable (no animation library, no IntersectionObserver). The
 * text is always in the DOM and visible to assistive tech; the mask
 * animation just plays once on mount.
 */
export function TextReveal({
  segments,
  as: Tag = "h2",
  className,
  delay = 0,
}: {
  segments: Segment[];
  as?: ElementType;
  className?: string;
  delay?: number;
}) {
  const words = segments.flatMap((seg, si) => {
    const isObj = typeof seg !== "string";
    const text = isObj ? seg.text : seg;
    const italic = isObj ? Boolean(seg.italic) : false;
    const accent = isObj ? Boolean(seg.accent) : false;
    return text
      .split(/(\s+)/)
      .filter((t) => t.length > 0)
      .map((w, wi) => ({ w, italic, accent, key: `${si}-${wi}` }));
  });

  return (
    <Tag className={`${styles.reveal} ${className ?? ""}`}>
      {words.map((it, i) =>
        it.w.trim() === "" ? (
          <span key={it.key}>&nbsp;</span>
        ) : (
          <span key={it.key} className={styles.reveal__word}>
            <span
              className={[
                styles.reveal__inner,
                it.italic ? "italic" : "",
                it.accent ? styles["reveal__inner--accent"] : "",
              ].join(" ")}
              style={{ animationDelay: `${delay + i * 0.05}s` } as CSSProperties}
            >
              {it.w}
            </span>
          </span>
        ),
      )}
    </Tag>
  );
}
