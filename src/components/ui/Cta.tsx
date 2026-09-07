"use client";

import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import styles from "./Cta.module.scss";

type Common = {
  children: ReactNode;
  variant?: "line" | "solid" | "ghost" | "pill";
  tone?: "ink" | "paper";
  className?: string;
};

type AsLink = Common & { href: string } & Omit<ComponentProps<typeof Link>, "href" | "className">;
type AsButton = Common & { href?: undefined } & Omit<
    ComponentProps<"button">,
    "className" | "children"
  >;

const arrow = (
  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none">
    <path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export function Cta(props: AsLink | AsButton) {
  const { children, variant = "line", tone = "ink", className, href, ...rest } = props;
  const cls = [
    styles.cta,
    styles[`cta--${variant}`],
    styles[`cta--${tone}`],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const inner = (
    <>
      <span className={styles.cta__label}>{children}</span>
      <span className={styles.cta__icon}>{arrow}</span>
    </>
  );

  if (typeof href === "string") {
    return (
      <Link href={href} className={cls} {...(rest as Omit<ComponentProps<typeof Link>, "href">)}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} {...(rest as ComponentProps<"button">)}>
      {inner}
    </button>
  );
}
