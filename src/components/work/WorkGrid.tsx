import { Reveal } from "@/components/motion/Reveal";
import type { ProjectCard } from "@/lib/types";
import { ProjectTile } from "./ProjectTile";
import styles from "./WorkGrid.module.scss";

/** Broken editorial grid — alternating column spans and vertical offsets. */
export function WorkGrid({ projects }: { projects: ProjectCard[] }) {
  if (projects.length === 0) {
    return <p className={styles.grid__empty}>No projects here yet. Check back soon.</p>;
  }

  return (
    <div className={styles.grid}>
      {projects.map((p, i) => {
        const rhythm = i % 5;
        const span = rhythm === 0 ? 7 : rhythm === 1 ? 5 : 4;
        const offset = rhythm === 3;
        return (
          <Reveal
            key={p.id}
            className={styles.grid__cell}
            style={{ ["--span" as string]: span, marginTop: offset ? "clamp(24px, 5vw, 64px)" : 0 }}
            delay={(i % 3) * 0.06}
          >
            <ProjectTile project={p} size={span >= 7 ? "lg" : "md"} />
          </Reveal>
        );
      })}
    </div>
  );
}
