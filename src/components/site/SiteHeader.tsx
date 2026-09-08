"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { EnquiryButton } from "./EnquiryModal";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { ThemeToggle } from "./ThemeToggle";
import { Wordmark } from "./Wordmark";
import styles from "./SiteHeader.module.scss";

export function SiteHeader() {
  const t = useTranslations("nav");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  const NAV = [
    { href: "/work" as const, label: t("work") },
    { href: "/about" as const, label: t("studio") },
    { href: "/promotions" as const, label: t("promotions") },
    { href: "/contact" as const, label: t("contact") },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <header className={`${styles.header} ${scrolled ? styles["header--solid"] : ""}`}>
      <div className={`shell ${styles.header__bar}`}>
        <Link href="/" className={styles.header__brand} aria-label="Sand Creative home">
          <Wordmark />
        </Link>

        <nav className={styles.header__nav} aria-label="Primary">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.header__link} ${
                pathname.startsWith(item.href) ? styles["header__link--active"] : ""
              }`}
            >
              {item.label}
            </Link>
          ))}
          <LocaleSwitcher />
          <ThemeToggle />
          <EnquiryButton variant="pill">{t("startProject")}</EnquiryButton>
        </nav>

        <button
          className={styles.header__burger}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span data-open={menuOpen} />
          <span data-open={menuOpen} />
        </button>
      </div>

      {menuOpen && (
        <div className={styles.header__sheet}>
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={styles.header__sheetLink}>
              {item.label}
            </Link>
          ))}
          <div className={styles.header__sheetCta}>
            <EnquiryButton variant="line">{t("startEnquiry")}</EnquiryButton>
            <div className={styles.header__sheetSwitchers}>
              <LocaleSwitcher />
              <ThemeToggle />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
