import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/motion/Reveal";
import { EnquiryButton } from "@/components/site/EnquiryModal";
import { Media } from "@/components/site/Media";
import { PageIntro } from "@/components/site/PageIntro";
import { api } from "@/lib/api";
import styles from "./about.module.scss";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Studio",
    description:
      "Sand Creative Limited is a Lagos audiovisual and creative company delivering world-class quality to brands, venues and individuals: installation, production and creative work under one roof.",
    alternates: { canonical: "/about" },
  };
}

export default async function AboutPage() {
  const t = await getTranslations("about");

  const { meta } = await api.projects({ pageSize: 1 });
  const projectCount = meta.total > 0 ? `${meta.total}+` : "20+";

  const STATS = [
    { value: "6", label: t("statsCore") },
    { value: "1", label: t("statsCrew") },
    { value: "Lagos", label: t("statsBase") },
    { value: projectCount, label: t("statsProjects") },
  ];

  const steps = t.raw("steps") as { title: string; body: string }[];

  return (
    <>
      <PageIntro
        eyebrow={t("eyebrow")}
        title={[t("titleBefore"), { text: t("titleAccent"), italic: true }, t("titleAfter")]}
        lede={t("lede")}
      />

      <section className={`shell ${styles.about__story}`}>
        <Reveal className={styles.about__storyMedia}>
          <Media
            src={null}
            alt="Sand Creative crew on site"
            label="Studio"
            ratio="4 / 5"
            sizes="(max-width: 900px) 100vw, 40vw"
          />
        </Reveal>
        <div className={styles.about__storyText}>
          <Reveal as="p">{t("story1")}</Reveal>
          <Reveal as="p" delay={0.05}>{t("story2")}</Reveal>
          <Reveal as="p" delay={0.1}>{t("story3")}</Reveal>
        </div>
      </section>

      <section className={styles.about__stats}>
        <div className={`shell ${styles.about__statsRow}`}>
          {STATS.map((s) => (
            <Reveal key={s.label} className={styles.about__stat}>
              <span className={`serif ${styles.about__statValue}`}>{s.value}</span>
              <span className={styles.about__statLabel}>{s.label}</span>
            </Reveal>
          ))}
        </div>
      </section>

      <section className={`shell ${styles.about__how}`}>
        <div className={styles.about__howHead}>
          <span className="kicker">{t("howKicker")}</span>
          <h2 className={`serif ${styles.about__howTitle}`}>{t("howTitle")}</h2>
        </div>
        <div className={styles.about__steps}>
          {steps.map((step, i) => (
            <Reveal key={step.title} className={styles.about__step} delay={(i % 2) * 0.08}>
              <span className={`serif-text ${styles.about__stepNum}`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className={`serif ${styles.about__stepTitle}`}>{step.title}</h3>
              <p className={styles.about__stepBody}>{step.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className={`shell ${styles.about__cta}`}>
        <h2 className={`serif ${styles.about__ctaTitle}`}>
          {t("ctaTitle")}
          <span className="italic">{t("ctaAccent")}</span>
        </h2>
        <EnquiryButton variant="solid">{t("enquiry")}</EnquiryButton>
      </section>
    </>
  );
}
