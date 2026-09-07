import { Link } from "@/i18n/navigation";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/format";
import styles from "./FilterBar.module.scss";

export function FilterBar({ active }: { active?: string }) {
  return (
    <nav className={styles.filter} aria-label="Filter projects by discipline">
      <Link
        href="/work"
        className={`${styles.filter__chip} ${!active ? styles["filter__chip--on"] : ""}`}
      >
        All
      </Link>
      {CATEGORY_ORDER.map((slug) => (
        <Link
          key={slug}
          href={`/work/${slug}`}
          className={`${styles.filter__chip} ${active === slug ? styles["filter__chip--on"] : ""}`}
        >
          {CATEGORY_LABELS[slug]}
        </Link>
      ))}
    </nav>
  );
}
