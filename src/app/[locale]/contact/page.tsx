import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/site/ContactForm";
import { PageIntro } from "@/components/site/PageIntro";
import styles from "./contact.module.scss";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Contact",
    description:
      "Talk to Sand Creative about your audiovisual or creative project: installations, event sound, photography, podcasts and studio design. Based in Sangotedo, Lagos.",
    alternates: { canonical: "/contact" },
  };
}

export default async function ContactPage() {
  const t = await getTranslations("contact");

  return (
    <>
      <PageIntro
        eyebrow={t("eyebrow")}
        title={[t("titleBefore"), { text: t("titleAccent"), italic: true }, t("titleAfter")]}
        lede={t("lede")}
      />

      <section className={`shell ${styles.contact}`}>
        <div className={styles.contact__form}>
          <ContactForm />
        </div>

        <aside className={styles.contact__aside}>
          <div className={styles.contact__block}>
            <span className="kicker">{t("callKicker")}</span>
            <a href="tel:+2349032942234">+234 903 294 2234</a>
            <a href="tel:+2348138784122">+234 813 878 4122</a>
          </div>
          <div className={styles.contact__block}>
            <span className="kicker">{t("emailKicker")}</span>
            <a href="mailto:sandcreativestudios@gmail.com">sandcreativestudios@gmail.com</a>
          </div>
          <div className={styles.contact__block}>
            <span className="kicker">{t("socialKicker")}</span>
            <a href="https://instagram.com/sandcreativestudios" target="_blank" rel="noreferrer">
              @sandcreativestudios
            </a>
          </div>
          <div className={styles.contact__block}>
            <span className="kicker">{t("studioKicker")}</span>
            <p>{t("address")}</p>
          </div>
          <div className={styles.contact__block}>
            <span className="kicker">{t("hoursKicker")}</span>
            <p>{t("hours")}</p>
          </div>
        </aside>
      </section>
    </>
  );
}
