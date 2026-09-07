"use client";

import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { Media } from "@/components/site/Media";
import { Cta } from "@/components/ui/Cta";
import { pad2 } from "@/lib/format";
import type { ProjectCard } from "@/lib/types";
import styles from "./SelectedWork.module.scss";

export function SelectedWork({ projects }: { projects: ProjectCard[] }) {
  const t = useTranslations("home");
  const [active, setActive] = useState(0);
  if (projects.length === 0) return null;
  const current = projects[active]!;

  return (
    <section className={`shell ${styles.work}`} aria-labelledby="selected-work">
      <div className={styles.work__head}>
        <h2 className={`serif ${styles.work__title}`} id="selected-work">
          {t("selectedWork")}
        </h2>
        <Cta href="/work">{t("viewAll")}</Cta>
      </div>

      <div className={styles.work__body}>
        <ol className={styles.work__list}>
          {projects.map((p, i) => (
            <li key={p.id}>
              <Link
                href={`/projects/${p.slug}`}
                className={`${styles.work__row} ${i === active ? styles["work__row--active"] : ""}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <span className={styles.work__num}>{pad2(i + 1)}</span>
                <span className={styles.work__main}>
                  <span className={`serif ${styles.work__name}`}>{p.title}</span>
                  <span className={styles.work__sub}>{p.client ?? p.location ?? ""}</span>
                </span>
                <span className={styles.work__cat}>{p.categoryLabel}</span>
                <span className={`serif-text ${styles.work__year}`}>{p.year ?? ""}</span>
              </Link>
            </li>
          ))}
        </ol>

        <div className={styles.work__preview} aria-hidden="true">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className={styles.work__previewInner}
            >
              <Media
                src={current.coverImageUrl}
                alt=""
                label={current.categoryLabel}
                ratio="4 / 5"
                sizes="360px"
              />
            </motion.div>
          </AnimatePresence>
          <p className={`serif-text ${styles.work__previewCaption}`}>
            {String(pad2(active + 1))} · {current.title}
          </p>
        </div>
      </div>
    </section>
  );
}
