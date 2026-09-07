import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { EnquiryButton } from "@/components/site/EnquiryModal";
import { Media } from "@/components/site/Media";
import { PageIntro } from "@/components/site/PageIntro";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import styles from "./promotions.module.scss";

export const revalidate = 30;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Promotions",
    description: "Current offers and packages from Sand Creative, a Lagos audiovisual and creative studio.",
    alternates: { canonical: "/promotions" },
  };
}

export default async function PromotionsPage() {
  const t = await getTranslations("promotions");
  const promotions = await api.activePromotions();

  return (
    <>
      <PageIntro
        eyebrow={t("eyebrow")}
        title={[t("titleBefore"), { text: t("titleAccent"), italic: true }, t("titleAfter")]}
        lede={t("lede")}
      />

      <div className="shell">
        {promotions.length === 0 ? (
          <div className={styles.promos__empty}>
            <p className="serif">{t("empty")}</p>
            <p>
              {t("emptyFollow")
                .split("@sandcreativestudios")
                .reduce<React.ReactNode[]>((acc, part, i, arr) => {
                  acc.push(part);
                  if (i < arr.length - 1) {
                    acc.push(
                      <a key={i} href="https://instagram.com/sandcreativestudios">
                        @sandcreativestudios
                      </a>
                    );
                  }
                  return acc;
                }, [])}
            </p>
          </div>
        ) : (
          <ul className={styles.promos}>
            {promotions.map((p, i) => (
              <Reveal as="li" key={p.id} className={styles.promos__item} delay={(i % 2) * 0.08}>
                <div className={styles.promos__media}>
                  <Media src={p.imageUrl} alt={p.title} label="Promotion" ratio="4 / 3" sizes="(max-width: 900px) 100vw, 45vw" />
                  {p.badge && <span className={styles.promos__badge}>{p.badge}</span>}
                </div>
                <div className={styles.promos__body}>
                  <h2 className={`serif ${styles.promos__title}`}>{p.title}</h2>
                  {p.description && <p className={styles.promos__desc}>{p.description}</p>}
                  {p.endsAt && (
                    <p className={styles.promos__ends}>{t("endsPrefix")} {formatDate(p.endsAt)}</p>
                  )}
                  <div className={styles.promos__cta}>
                    {p.ctaUrl ? (
                      <Link href={p.ctaUrl} className={styles.promos__link}>
                        {p.ctaLabel ?? t("learnMore")} &rarr;
                      </Link>
                    ) : (
                      <EnquiryButton variant="line" service={p.title}>
                        {p.ctaLabel ?? t("enquire")}
                      </EnquiryButton>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
