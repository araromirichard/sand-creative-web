import type {
  CategoryInfo,
  ClientLogo,
  Paginated,
  ProjectCard,
  ProjectDetail,
  Promotion,
} from "./types";

const BASE = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

type FetchOpts = { revalidate?: number; tags?: string[] };

async function get<T>(path: string, opts: FetchOpts = {}): Promise<T> {
  const res = await fetch(`${BASE}/api${path}`, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(5_000),
    next: { revalidate: opts.revalidate ?? 60, tags: opts.tags },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`API ${res.status} ${path} — ${body.slice(0, 200)}`);
  }
  return (await res.json()) as T;
}

/** Non-throwing variant for optional data (empty states instead of 500s). */
async function getSafe<T>(path: string, fallback: T, opts?: FetchOpts): Promise<T> {
  try {
    return await get<T>(path, opts);
  } catch (err) {
    console.error(`[api] ${path} failed:`, (err as Error).message);
    return fallback;
  }
}

const qs = (params: Record<string, string | number | boolean | undefined>) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined) s.set(k, String(v));
  const str = s.toString();
  return str ? `?${str}` : "";
};

export const api = {
  async projects(params: {
    category?: string;
    featured?: boolean;
    status?: string;
    sort?: "curated" | "recent" | "oldest";
    page?: number;
    pageSize?: number;
    q?: string;
  } = {}) {
    return getSafe<Paginated<ProjectCard>>(
      `/projects${qs(params)}`,
      { data: [], meta: { total: 0, page: 1, pageSize: 24, pageCount: 0 } },
    );
  },

  async project(slug: string) {
    return get<{ data: ProjectDetail }>(`/projects/${slug}`).then((r) => r.data);
  },

  async categories() {
    return getSafe<{ data: CategoryInfo[] }>(`/projects/categories`, { data: [] }).then((r) => r.data);
  },

  async activePromotions() {
    return getSafe<{ data: Promotion[] }>(`/promotions/active`, { data: [] }, { revalidate: 30 }).then(
      (r) => r.data,
    );
  },

  async clients() {
    return getSafe<{ data: ClientLogo[] }>(`/clients`, { data: [] }).then((r) => r.data);
  },
};
