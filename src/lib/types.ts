export type ProjectCategory =
  | "PHOTOGRAPHY"
  | "SOUND_INSTALLATIONS"
  | "EVENT_COVERAGE_SOUND"
  | "EVENT_COVERAGE_PHOTOGRAPHY"
  | "LED_SCREENS"
  | "STUDIO_DESIGN";

export interface CategoryInfo {
  value: ProjectCategory;
  slug: string;
  label: string;
  blurb: string;
  count?: number;
}

export interface ProjectCard {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  categorySlug: string | null;
  categoryLabel: string;
  client: string | null;
  location: string | null;
  year: number | null;
  summary: string | null;
  coverImageUrl: string | null;
  status: "ONGOING" | "COMPLETED";
  featured: boolean;
}

export interface ProjectDetail extends ProjectCard {
  body: string | null;
  meta: Record<string, string>;
  servicesUsed: string[];
  scopeItems: string[];
  images: { id: string; url: string; caption: string | null; width: number | null; height: number | null }[];
  next: ProjectCard | null;
}

export interface Promotion {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  ctaLabel: string | null;
  ctaUrl: string | null;
  badge: string | null;
  startsAt: string | null;
  endsAt: string | null;
}

export interface ClientLogo {
  id: string;
  name: string;
  logoUrl: string | null;
  websiteUrl: string | null;
}

export interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; pageSize: number; pageCount: number };
}
