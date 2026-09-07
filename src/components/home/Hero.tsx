"use client";

import { useTranslations } from "next-intl";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { EnquiryButton } from "@/components/site/EnquiryModal";
import { Marquee } from "@/components/site/Marquee";
import { Media } from "@/components/site/Media";
import { TextReveal } from "@/components/motion/TextReveal";
import { Cta } from "@/components/ui/Cta";
import { HeroPlexus } from "./HeroPlexus";
import styles from "./Hero.module.scss";

export function Hero({ coverImage }: { coverImage?: string | null }) {
  const t = useTranslations("home");
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduced ? "0%" : "14%"]);

  const services = t.raw("services") as string[];
  const titleSegments = [
    t("titleBefore"),
    { text: t("titleAccent"), italic: true, accent: true },
    t("titleAfter"),
  ];

  return (
    <section className={styles.hero} ref={ref}>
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
            <motion.div className={styles.hero__parallax} style={{ y }}>
              <Media
                src={coverImage}
                alt="Sand Creative audio and screen installation at Isimi Chapel, Lagos"
                label="Isimi Chapel, Lagos"
                sizes="(max-width: 1024px) 100vw, 65vw"
                priority
                stretch
              />
            </motion.div>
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
