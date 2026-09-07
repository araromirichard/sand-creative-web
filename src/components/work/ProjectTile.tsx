import { Link } from "@/i18n/navigation";
import { Media } from "@/components/site/Media";
import type { ProjectCard } from "@/lib/types";
import styles from "./ProjectTile.module.scss";

export function ProjectTile({
  project,
  size = "md",
}: {
  project: ProjectCard;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <Link href={`/projects/${project.slug}`} className={`${styles.tile} ${styles[`tile--${size}`]}`}>
      <div className={styles.tile__imageWrap}>
        <Media
          src={project.coverImageUrl}
          alt={project.title}
          label={project.categoryLabel}
          ratio={size === "lg" ? "16 / 10" : "4 / 3"}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 40vw"
        />
        <div className={styles.tile__overlay} aria-hidden="true">
          <span className={styles.tile__overlayCat}>{project.categoryLabel}</span>
          <span className={styles.tile__overlayTitle}>{project.title}</span>
        </div>
      </div>

      <div className={styles.tile__meta}>
        <h3 className={`serif ${styles.tile__title}`}>{project.title}</h3>
        <p className={styles.tile__sub}>
          {[project.client ?? project.location, project.year].filter(Boolean).join(", ")}
        </p>
      </div>

      {project.status === "ONGOING" && <span className={styles.tile__flag}>Ongoing</span>}
    </Link>
  );
}
