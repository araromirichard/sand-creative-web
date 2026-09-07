import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/motion/Reveal";
import type { ClientLogo } from "@/lib/types";
import styles from "./Clients.module.scss";

export async function Clients({ clients }: { clients: ClientLogo[] }) {
  const t = await getTranslations("home");
  const baseNames = clients.length > 0 ? clients.map((c) => c.name) : ["LandWey", "Isimi Lagos"];
  const names = [...baseNames, "Christian Empowerment Center, Ghana", "CGMi Living Springs, Lagos"];

  return (
    <section className={`shell ${styles.clients}`} aria-label="Selected clients">
      <span className="kicker">{t("clientsKicker")}</span>
      <Reveal as="p" className={`serif ${styles.clients__line}`}>
        {names.map((n, i) => (
          <span key={n}>
            {n}
            {i < names.length - 1 && <span className={styles.clients__dot}> · </span>}
          </span>
        ))}
      </Reveal>
    </section>
  );
}
