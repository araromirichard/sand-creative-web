import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { Media } from "@/components/site/Media";
import { EnquiryButton } from "@/components/site/EnquiryModal";
import { api } from "@/lib/api";
import type { ProjectDetail } from "@/lib/types";
import styles from "./project.module.scss";

export const revalidate = 60;

async function load(slug: string): Promise<ProjectDetail | null> {
  try {
    return await api.project(slug);
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await load(slug);
  if (!project) return {};
  return {
    title: project.title,
    description:
      project.summary ??
      `${project.categoryLabel} project by Sand Creative${project.client ? ` for ${project.client}` : ""}.`,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: project.coverImageUrl
      ? { images: [{ url: project.coverImageUrl }], title: project.title }
      : { title: project.title },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug } = await params;
  const [project, t] = await Promise.all([load(slug), getTranslations("project")]);
  if (!project) notFound();

  const paragraphs = (project.body ?? "").split(/\n{2,}/).filter(Boolean);
  const metaEntries = Object.entries(project.meta ?? {});

  return (
    <article className={styles.project}>
      <header className={`shell ${styles.project__head}`}>
        <div className={`kicker ${styles.project__crumb}`}>
          <Link href="/work">{t("backKicker")} Work</Link> &nbsp;/&nbsp; {project.categoryLabel}
        </div>
        <h1 className={`serif ${styles.project__title}`}>
          {project.title}
          {project.client && (
            <>
              <br />
              <span className={`italic ${styles.project__client}`}>{project.client}</span>
            </>
          )}
        </h1>
      </header>

      <div className={styles.project__hero}>
        <Media
          src={project.coverImageUrl}
          alt={project.title}
          label={project.categoryLabel}
          ratio="21 / 9"
          sizes="100vw"
          priority
        />
      </div>

      <div className={`shell ${styles.project__body}`}>
        <aside className={styles.project__meta}>
          {metaEntries.length === 0 && (
            <>
              {project.client && <Meta k={t("clientLabel")} v={project.client} />}
              {project.location && <Meta k={t("locationLabel")} v={project.location} />}
              {project.year && <Meta k={t("yearLabel")} v={String(project.year)} />}
            </>
          )}
          {metaEntries.map(([k, v]) => (
            <Meta key={k} k={k} v={v} />
          ))}
          {project.servicesUsed.length > 0 && (
            <Meta k={t("servicesLabel")} v={project.servicesUsed.join("\n")} />
          )}
          <Meta
            k="Status"
            v={project.status === "ONGOING" ? t("statusOngoing") : t("statusCompleted")}
          />
        </aside>

        <div className={styles.project__prose}>
          {project.summary && (
            <p className={`serif-text ${styles.project__lede}`}>{project.summary}</p>
          )}
          {paragraphs.length > 0 ? (
            paragraphs.map((p, i) => <p key={i}>{p}</p>)
          ) : (
            <p className={styles.project__placeholder}>
              A full write-up of this project is on the way.
            </p>
          )}
        </div>
      </div>

      {project.images.length > 0 && (
        <div className={`shell ${styles.project__mosaic}`}>
          {project.images.map((img, i) => (
            <Reveal
              key={img.id}
              className={styles.project__shot}
              data-wide={i % 3 === 0 || undefined}
              delay={(i % 3) * 0.06}
            >
              <Media
                src={img.url}
                alt={img.caption ?? project.title}
                ratio={i % 3 === 0 ? "16 / 9" : "4 / 3"}
                sizes="(max-width: 768px) 100vw, 66vw"
              />
              {img.caption && <p className={styles.project__caption}>{img.caption}</p>}
            </Reveal>
          ))}
        </div>
      )}

      {project.scopeItems.length > 0 && (
        <section className={`shell ${styles.project__scope}`}>
          <h2 className={`serif ${styles.project__scopeTitle}`}>{t("scopeTitle")}</h2>
          <ul className={styles.project__scopeList}>
            {project.scopeItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      <div className={styles.project__next}>
        <div className={`shell ${styles.project__nextInner}`}>
          {project.next ? (
            <Link href={`/projects/${project.next.slug}`} className={styles.project__nextLink}>
              <span className="kicker">{t("nextKicker")}</span>
              <span className={`serif ${styles.project__nextTitle}`}>
                {project.next.title} &rarr;
              </span>
            </Link>
          ) : (
            <Link href="/work" className={styles.project__nextLink}>
              <span className="kicker">{t("backKicker")}</span>
              <span className={`serif ${styles.project__nextTitle}`}>{t("backLabel")} &rarr;</span>
            </Link>
          )}
          <EnquiryButton variant="line">{t("enquiry")}</EnquiryButton>
        </div>
      </div>
    </article>
  );
}

function Meta({ k, v }: { k: string; v: string }) {
  return (
    <div className={styles.project__metaRow}>
      <span className={styles.project__metaKey}>{k}</span>
      <span className={styles.project__metaVal}>{v}</span>
    </div>
  );
}
