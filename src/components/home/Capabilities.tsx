import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/motion/Reveal";
import styles from "./Capabilities.module.scss";

export async function Capabilities() {
  const t = await getTranslations("home");
  const items = t.raw("capItems") as { title: string; body: string }[];
  const title = t("capTitle");

  return (
    <section className={`shell ${styles.cap}`} aria-labelledby="capabilities">
      <div className={styles.cap__head}>
        <span className="kicker">{t("capKicker")}</span>
        <h2 className={`serif ${styles.cap__title}`} id="capabilities">
          {title.split("\n").map((line, i) => (
            <span key={i}>
              {line}
              {i === 0 && <br />}
            </span>
          ))}
        </h2>
      </div>

      <div className={styles.cap__grid}>
        {items.map((item, i) => (
          <Reveal key={item.title} className={styles.cap__item} delay={(i % 2) * 0.08}>
            <h3 className={`serif ${styles.cap__itemTitle}`}>{item.title}</h3>
            <p className={styles.cap__itemBody}>{item.body}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
