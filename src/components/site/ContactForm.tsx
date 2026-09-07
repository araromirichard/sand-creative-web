"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { usePathname } from "@/i18n/navigation";
import styles from "./ContactForm.module.scss";

const API = process.env.NEXT_PUBLIC_API_URL ?? "";

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const t = useTranslations("form");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const pathname = usePathname();

  const services = t.raw("services") as string[];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    if (data.company) return;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch(`${API}/api/enquiries`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone || undefined,
          service: data.service || undefined,
          message: data.message,
          source: "contact-page",
          pagePath: pathname,
        }),
      });
      if (!res.ok) {
        const b = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
        throw new Error(b?.error?.message ?? "Something went wrong. Please try again.");
      }
      setStatus("sent");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError((err as Error).message);
    }
  }

  if (status === "sent") {
    return (
      <div className={styles.form__done}>
        <p className="kicker">{t("successKicker")}</p>
        <p className={`serif ${styles.form__doneText}`}>{t("successText")}</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className={styles.form__hp} aria-hidden="true" />

      <div className={styles.form__row}>
        <label className={styles.form__field}>
          <span>{t("name")}</span>
          <input name="name" required minLength={2} autoComplete="name" />
        </label>
        <label className={styles.form__field}>
          <span>{t("email")}</span>
          <input name="email" type="email" required autoComplete="email" />
        </label>
      </div>

      <div className={styles.form__row}>
        <label className={styles.form__field}>
          <span>{t("phone")}</span>
          <input name="phone" type="tel" autoComplete="tel" />
        </label>
        <label className={styles.form__field}>
          <span>{t("service")}</span>
          <select name="service" defaultValue="">
            <option value="">{t("selectService")}</option>
            {services.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className={styles.form__field}>
        <span>{t("message")}</span>
        <textarea name="message" required minLength={10} rows={6} />
      </label>

      {status === "error" && <p className={styles.form__error}>{error}</p>}

      <button type="submit" className={styles.form__submit} disabled={status === "sending"}>
        {status === "sending" ? t("sending") : t("submit")}
      </button>
    </form>
  );
}
