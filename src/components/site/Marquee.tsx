"use client";

import { useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import styles from "./Marquee.module.scss";

/** Seamless CSS marquee. Content is duplicated for the loop. */
export function Marquee({
  children,
  speed = 38,
  reverse = false,
  className,
}: {
  children: ReactNode;
  speed?: number;
  reverse?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <div className={`${styles.marquee} ${className ?? ""}`} data-static={reduced || undefined}>
      <div
        className={styles.marquee__track}
        style={{ animationDuration: `${speed}s`, animationDirection: reverse ? "reverse" : "normal" }}
      >
        <div className={styles.marquee__group}>{children}</div>
        <div className={styles.marquee__group} aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
