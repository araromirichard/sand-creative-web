import { Link } from "@/i18n/navigation";
import { Marquee } from "@/components/site/Marquee";
import { Cta } from "@/components/ui/Cta";
import type { Promotion } from "@/lib/types";
import styles from "./PromoStrip.module.scss";

export function PromoStrip({ promotions }: { promotions: Promotion[] }) {
  if (promotions.length === 0) return null;

  return (
    <section className={styles.promo} aria-label="Current promotions">
      <div className={`shell ${styles.promo__inner}`}>
        <div className={styles.promo__lead}>
          <span className="kicker" style={{ color: "#8fb0ff" }}>
            Now on
          </span>
        </div>

        <div className={styles.promo__stream}>
          <Marquee speed={promotions.length > 1 ? 30 : 26}>
            {promotions.map((p) => (
              <Link
                key={p.id}
                href={p.ctaUrl || "/promotions"}
                className={styles.promo__item}
              >
                {p.badge && <span className={styles.promo__badge}>{p.badge}</span>}
                <span className={`serif ${styles.promo__title}`}>{p.title}</span>
                <span className={styles.promo__sep}>/</span>
              </Link>
            ))}
          </Marquee>
        </div>

        <Cta href="/promotions" variant="line" tone="paper" className={styles.promo__cta}>
          All promotions
        </Cta>
      </div>
    </section>
  );
}
