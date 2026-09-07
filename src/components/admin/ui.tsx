"use client";

import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import styles from "./ui.module.scss";

export function Button({
  variant = "primary",
  size = "md",
  loading,
  children,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger" | "subtle";
  size?: "sm" | "md";
  loading?: boolean;
}) {
  return (
    <button
      className={`${styles.btn} ${styles[`btn--${variant}`]} ${styles[`btn--${size}`]} ${className ?? ""}`}
      disabled={loading || rest.disabled}
      {...rest}
    >
      {loading ? "Working…" : children}
    </button>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className={styles.field}>
      <span className={styles.field__label}>{label}</span>
      {children}
      {hint && !error && <span className={styles.field__hint}>{hint}</span>}
      {error && <span className={styles.field__error}>{error}</span>}
    </label>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={styles.input} {...props} />;
}
export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={styles.input} {...props} />;
}
export function Select({ children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={styles.input} {...props}>
      {children}
    </select>
  );
}

export function Tag({ tone = "neutral", children }: { tone?: "neutral" | "info" | "ok" | "warn" | "danger"; children: ReactNode }) {
  return <span className={`${styles.tag} ${styles[`tag--${tone}`]}`}>{children}</span>;
}

export function PageHead({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <div className={styles.head}>
      <h1 className={styles.head__title}>{title}</h1>
      {actions && <div className={styles.head__actions}>{actions}</div>}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`${styles.card} ${className ?? ""}`}>{children}</div>;
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className={styles.empty}>{children}</div>;
}
