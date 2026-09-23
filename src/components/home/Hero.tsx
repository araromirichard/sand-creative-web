"use client";

import { useTranslations } from "next-intl";
import { EnquiryButton } from "@/components/site/EnquiryModal";
import { Marquee } from "@/components/site/Marquee";
import { TextReveal } from "@/components/motion/TextReveal";
import { Cta } from "@/components/ui/Cta";
import { HeroPlexus } from "./HeroPlexus";
import { HeroCarousel } from "./HeroCarousel";
import styles from "./Hero.module.scss";

export function Hero({ coverImage: _coverImage }: { coverImage?: string | null }) {
  const t = useTranslations("home");

  const services = t.raw("services") as string[];
  const titleSegments = [
    t("titleBefore"),
    { text: t("titleAccent"), italic: true, accent: true },
    t("titleAfter"),
  ];

  return (
    <section className={styles.hero}>
      <HeroPlexus />

      <div className={`shell ${styles.hero__content}`}>
        <div className={styles.hero__head}>
          <p className={`kicker ${styles.hero__kicker}`}>{t("kicker")}</p>
          <TextReveal
            as="h1"
            className={styles.hero__title}
            segments={titleSegments}
          />
        </div>

        <div className={styles.hero__lower}>
          <div className={styles.hero__media}>
            <HeroCarousel />
          </div>

          <div className={styles.hero__aside}>
            <p className={styles.hero__lede}>{t("lede")}</p>
            <div className={styles.hero__actions}>
              <Cta href="/work" variant="solid">
                {t("seeWork")}
              </Cta>
              <EnquiryButton variant="line">{t("startProject")}</EnquiryButton>
            </div>
          </div>
        </div>
      </div>

      <div className={`${styles.hero__ticker} ${styles.hero__content}`}>
        <Marquee speed={40}>
          {services.map((s) => (
            <span className={styles.hero__tickerItem} key={s}>
              {s}
              <span className={styles.hero__dot}>/</span>
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
