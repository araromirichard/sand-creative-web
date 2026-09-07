"use client";

import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "@/i18n/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";
import { Cta } from "@/components/ui/Cta";
import styles from "./EnquiryModal.module.scss";

type Ctx = { open: (service?: string) => void; close: () => void };
const EnquiryCtx = createContext<Ctx | null>(null);

export function useEnquiry() {
  const ctx = useContext(EnquiryCtx);
  if (!ctx) throw new Error("useEnquiry must be used within <EnquiryProvider>");
  return ctx;
}

const API = process.env.NEXT_PUBLIC_API_URL ?? "";

type Status = "idle" | "sending" | "sent" | "error";

export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const t = useTranslations("enquiry");
  const [isOpen, setOpen] = useState(false);
  const [service, setService] = useState<string>("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const titleId = useId();

  const services = t.raw("services") as string[];

  const open = useCallback((preset?: string) => {
    setService(preset ?? "");
    setStatus("idle");
    setErrorMsg("");
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  const value = useMemo<Ctx>(() => ({ open, close }), [open, close]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [isOpen]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    if (data.company) return;
    setStatus("sending");
    setErrorMsg("");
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
          source: "quick-modal",
          pagePath: pathname,
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
        throw new Error(body?.error?.message ?? "Something went wrong. Please try again.");
      }
      setStatus("sent");
      form.reset();
    } catch (err) {
      setStatus("error");
      setErrorMsg((err as Error).message);
    }
  }

  return (
    <EnquiryCtx.Provider value={value}>
      {children}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className={styles.enquiry}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
          >
            <button className={styles.enquiry__scrim} aria-label={t("closeLabel")} onClick={close} />
            <motion.div
              className={styles.enquiry__panel}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <button className={styles.enquiry__close} onClick={close} aria-label={t("closeAriaLabel")}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>

              {status === "sent" ? (
                <div className={styles.enquiry__done}>
                  <p className="kicker">{t("successKicker")}</p>
                  <h2 className={`serif ${styles.enquiry__title}`} id={titleId}>
                    {t("successTitle")}
                  </h2>
                  <p className={styles.enquiry__lede}>{t("successLede")}</p>
                  <Cta variant="line" onClick={close}>
                    {t("close")}
                  </Cta>
                </div>
              ) : (
                <>
                  <p className="kicker">{t("kicker")}</p>
                  <h2 className={`serif ${styles.enquiry__title}`} id={titleId}>
                    {t("titleBefore")}
                    <span className="italic">{t("titleAccent")}</span>
                    {t("titleAfter")}
                  </h2>

                  <form className={styles.enquiry__form} onSubmit={handleSubmit} noValidate>
                    <input type="text" name="company" tabIndex={-1} autoComplete="off" className={styles.enquiry__hp} aria-hidden="true" />

                    <label className={styles.enquiry__field}>
                      <span>{t("name")}</span>
                      <input name="name" required minLength={2} autoComplete="name" />
                    </label>

                    <div className={styles.enquiry__row}>
                      <label className={styles.enquiry__field}>
                        <span>{t("email")}</span>
                        <input name="email" type="email" required autoComplete="email" />
                      </label>
                      <label className={styles.enquiry__field}>
                        <span>{t("phone")}</span>
                        <input name="phone" type="tel" autoComplete="tel" />
                      </label>
                    </div>

                    <label className={styles.enquiry__field}>
                      <span>{t("service")}</span>
                      <select name="service" defaultValue={service}>
                        <option value="">{t("selectService")}</option>
                        {services.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className={styles.enquiry__field}>
                      <span>{t("planning")}</span>
                      <textarea name="message" required minLength={10} rows={4} />
                    </label>

                    {status === "error" && <p className={styles.enquiry__error}>{errorMsg}</p>}

                    <div className={styles.enquiry__actions}>
                      <button type="submit" className={styles.enquiry__submit} disabled={status === "sending"}>
                        {status === "sending" ? t("sending") : t("submit")}
                      </button>
                      <span className={styles.enquiry__note}>
                        {t("orEmail")} <a href="mailto:sandcreativestudios@gmail.com">sandcreativestudios@gmail.com</a>
                      </span>
                    </div>
                  </form>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </EnquiryCtx.Provider>
  );
}

/** Convenience trigger button used across the site. */
export function EnquiryButton({
  children,
  service,
  variant = "line",
  tone = "ink",
}: {
  children?: React.ReactNode;
  service?: string;
  variant?: "line" | "solid" | "ghost" | "pill";
  tone?: "ink" | "paper";
}) {
  const t = useTranslations("nav");
  const { open } = useEnquiry();
  return (
    <Cta variant={variant} tone={tone} onClick={() => open(service)}>
      {children ?? t("startEnquiry")}
    </Cta>
  );
}
