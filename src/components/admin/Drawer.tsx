"use client";

import { type ReactNode, useEffect } from "react";
import styles from "./Drawer.module.scss";

export function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className={styles.wrap}>
      <button className={styles.scrim} aria-label="Close" onClick={onClose} />
      <div className={`${styles.panel} ${wide ? styles["panel--wide"] : ""}`} role="dialog" aria-modal="true">
        <div className={styles.panel__head}>
          <h2>{title}</h2>
          <button className={styles.panel__close} onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className={styles.panel__body}>{children}</div>
        {footer && <div className={styles.panel__foot}>{footer}</div>}
      </div>
    </div>
  );
}
