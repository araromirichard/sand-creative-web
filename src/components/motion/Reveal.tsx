"use client";

import {
  type CSSProperties,
  type ElementType,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import styles from "./Reveal.module.scss";

/**
 * Fade + rise as the element scrolls into view. Uses IntersectionObserver
 * + CSS transitions (no animation library). Content is visible by default
 * and only hidden once JS confirms it can observe + reveal it, so it never
 * gets stuck invisible.
 */
export function Reveal({
  children,
  as: Tag = "div",
  delay = 0,
  className,
  style,
}: {
  children: ReactNode;
  as?: ElementType;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"idle" | "armed" | "shown">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("shown");
      return;
    }
    setState("armed");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState("shown");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    io.observe(el);
    // safety: if it's already on screen at mount, reveal next frame
    const t = setTimeout(() => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) setState("shown");
    }, 100);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, []);

  return (
    <Tag
      ref={ref}
      className={`${styles.reveal} ${className ?? ""}`}
      data-state={state}
      style={{ ...style, transitionDelay: state === "shown" ? `${delay}s` : "0s" }}
    >
      {children}
    </Tag>
  );
}
