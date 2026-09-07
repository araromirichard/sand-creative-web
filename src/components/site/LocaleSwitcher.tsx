"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import styles from "./LocaleSwitcher.module.scss";

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const toggle = () => {
    const next = locale === "en" ? "fr" : "en";
    router.replace(pathname, { locale: next });
  };

  return (
    <button
      className={styles.switcher}
      onClick={toggle}
      aria-label={locale === "en" ? "Passer en français" : "Switch to English"}
      title={locale === "en" ? "FR" : "EN"}
    >
      {locale === "en" ? "FR" : "EN"}
    </button>
  );
}
