import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { PageIntro } from "@/components/site/PageIntro";
import { FilterBar } from "@/components/work/FilterBar";
import { WorkGrid } from "@/components/work/WorkGrid";
import { api } from "@/lib/api";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/format";

export const revalidate = 60;

export function generateStaticParams() {
  return CATEGORY_ORDER.map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; locale: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const label = CATEGORY_LABELS[category];
  if (!label) return {};
  return {
    title: label,
    description: `${label} projects by Sand Creative, a Lagos audiovisual and creative studio.`,
    alternates: { canonical: `/work/${category}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string; locale: string }>;
}) {
  const { category } = await params;
  const t = await getTranslations("work");
  const label = CATEGORY_LABELS[category];
  if (!label) notFound();

  const { data } = await api.projects({ category, sort: "curated", pageSize: 48 });
  const parts = label.split(" ");
  const first = parts[0] ?? label;
  const rest = parts.slice(1);

  const categoryIntros = t.raw("categoryIntros") as Record<string, string>;

  return (
    <>
      <PageIntro
        eyebrow={
          <>
            <Link href="/work">{t("backToWork")}</Link> &nbsp;/&nbsp; {label}
          </>
        }
        title={
          rest.length
            ? [`${first} `, { text: rest.join(" "), italic: true }]
            : [{ text: first, italic: true }]
        }
        lede={categoryIntros[category]}
      />
      <div className="shell">
        <FilterBar active={category} />
      </div>
      <div className="shell">
        <WorkGrid projects={data} />
      </div>
    </>
  );
}
