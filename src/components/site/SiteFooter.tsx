"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { EnquiryButton } from "./EnquiryModal";
import { Wordmark } from "./Wordmark";
import styles from "./SiteFooter.module.scss";

const YEAR = new Date().getFullYear();

export function SiteFooter() {
  const t = useTranslations("footer");
  const tn = useTranslations("nav");

  return (
    <footer className={styles.footer}>
      <div className={`shell ${styles.footer__cta}`}>
        <h2 className={`serif ${styles.footer__headline}`}>
          {t("headlineBefore")}
          <span className="italic">{t("headlineAccent")}</span>
        </h2>
        <EnquiryButton variant="line">{t("enquiry")}</EnquiryButton>
      </div>

      <hr className="hairline" />

      <div className={`shell ${styles.footer__grid}`}>
        <div className={styles.footer__brand}>
          <Wordmark />
          <p className={styles.footer__address}>
            13, Adeyemi Crescent, Pearl Garden Estate, Sangotedo, Lagos, Nigeria.
          </p>
        </div>

        <nav className={styles.footer__col} aria-label="Footer">
          <span className="kicker">{t("explore")}</span>
          <Link href="/work">{tn("work")}</Link>
          <Link href="/about">{tn("studio")}</Link>
          <Link href="/promotions">{tn("promotions")}</Link>
          <Link href="/contact">{tn("contact")}</Link>
        </nav>

        <div className={styles.footer__col}>
          <span className="kicker">{t("contact")}</span>
          <a href="tel:+2349032942234">+234 903 294 2234</a>
          <a href="tel:+2348138784122">+234 813 878 4122</a>
          <a href="mailto:sandcreativestudios@gmail.com">sandcreativestudios@gmail.com</a>
          <a href="https://instagram.com/sandcreativestudios" target="_blank" rel="noreferrer">
            @sandcreativestudios
          </a>
        </div>
      </div>

      <div className={`shell ${styles.footer__legal}`}>
        <span>© {YEAR} Sand Creative Limited</span>
        <span>{t("tagline")}</span>
      </div>
    </footer>
  );
}
