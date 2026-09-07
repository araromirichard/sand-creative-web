import { Capabilities } from "@/components/home/Capabilities";
import { Clients } from "@/components/home/Clients";
import { Hero } from "@/components/home/Hero";
import { PromoStrip } from "@/components/home/PromoStrip";
import { SelectedWork } from "@/components/home/SelectedWork";
import { api } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, promotions, clients] = await Promise.all([
    api.projects({ featured: true, sort: "curated", pageSize: 6 }),
    api.activePromotions(),
    api.clients(),
  ]);

  const projects = featured.data.length
    ? featured.data
    : (await api.projects({ sort: "recent", pageSize: 6 })).data;

  return (
    <>
      <Hero coverImage={projects[0]?.coverImageUrl} />
      <SelectedWork projects={projects} />
      <Capabilities />
      <PromoStrip promotions={promotions} />
      <Clients clients={clients} />
    </>
  );
}
