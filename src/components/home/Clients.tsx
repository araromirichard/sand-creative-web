import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/motion/Reveal";
import type { ClientLogo } from "@/lib/types";
import styles from "./Clients.module.scss";

export async function Clients({ clients }: { clients: ClientLogo[] }) {
  const t = await getTranslations("home");
  const seen = new Set<string>();
  const unique = (clients.length > 0 ? clients : [{ name: "LandWey" }, { name: "Isimi Lagos" }] as ClientLogo[])
    .filter((c) => { if (seen.has(c.name)) return false; seen.add(c.name); return true; });
  const extras = ["Christian Empowerment Center, Ghana", "CGMi Living Springs, Lagos"].filter((n) => !seen.has(n));
  const names = [...unique.map((c) => c.name), ...extras];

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
