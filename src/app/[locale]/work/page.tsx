import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/site/PageIntro";
import { FilterBar } from "@/components/work/FilterBar";
import { WorkGrid } from "@/components/work/WorkGrid";
import { api } from "@/lib/api";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Work",
    description:
      "Selected audiovisual and creative projects by Sand Creative: sound installations, LED screens, event coverage, photography and studio design across Nigeria.",
    alternates: { canonical: "/work" },
  };
}

export default async function WorkPage() {
  const t = await getTranslations("work");
  const { data } = await api.projects({ sort: "curated", pageSize: 48 });

  return (
    <>
      <PageIntro
        eyebrow={t("eyebrow")}
        title={[t("titleBefore"), { text: t("titleAccent"), italic: true }, t("titleAfter")]}
        lede={t("lede")}
      />
      <div className="shell">
        <FilterBar />
      </div>
      <div className="shell">
        <WorkGrid projects={data} />
      </div>
    </>
  );
}
