import type { ReactNode } from "react";

/**
 * Scroll wrapper. We use the browser's native scrolling (with CSS
 * `scroll-behavior: smooth` for in-page anchors) — it is reliable across
 * environments and keeps scroll-linked effects (parallax, reveals) in
 * perfect sync with what's painted. Kept as a component so the layout
 * has a single place to reintroduce a smooth-scroll library later.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
