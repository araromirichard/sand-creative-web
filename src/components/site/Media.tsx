"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./Media.module.scss";

/**
 * Project imagery with a consistent editorial treatment. If no image is
 * set (or it fails to load) it falls back to a branded gradient panel with
 * a label, so layouts never show a dead grey box.
 */
export function Media({
  src,
  alt,
  label,
  ratio = "4 / 3",
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  stretch = false,
  className,
}: {
  src: string | null | undefined;
  alt: string;
  label?: string;
  ratio?: string;
  sizes?: string;
  priority?: boolean;
  stretch?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <div
      className={`${styles.media} ${showImage ? "" : styles["media--empty"]} ${className ?? ""}`}
      style={stretch ? { width: "100%", height: "100%" } : { aspectRatio: ratio }}
    >
      {showImage ? (
        <Image
          src={src as string}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={styles.media__img}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className={styles.media__label}>{label ?? "Sand Creative"}</span>
      )}
      <span className={styles.media__grain} aria-hidden="true" />
    </div>
  );
}
