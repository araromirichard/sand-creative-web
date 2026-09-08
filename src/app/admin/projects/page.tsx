"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Drawer } from "@/components/admin/Drawer";
import list from "@/components/admin/list.module.scss";
import { Button, Field, Input, PageHead, Select, Tag, Textarea } from "@/components/admin/ui";
import { adminApi, uploadToCloudinary, type ListEnvelope } from "@/lib/admin-api";

const CATEGORIES = [
  ["PHOTOGRAPHY", "Photography"],
  ["SOUND_INSTALLATIONS", "Sound Installations"],
  ["EVENT_COVERAGE_SOUND", "Event Sound Coverage"],
  ["EVENT_COVERAGE_PHOTOGRAPHY", "Event Photo Coverage"],
  ["LED_SCREENS", "LED Screen Installations"],
  ["STUDIO_DESIGN", "Studio Design & Installations"],
] as const;
const CAT_LABEL = Object.fromEntries(CATEGORIES);

interface Project {
  id: string;
  slug: string;
  title: string;
  category: string;
  client: string | null;
  location: string | null;
  year: number | null;
  summary: string | null;
  body: string | null;
  coverImageUrl: string | null;
  coverImagePublicId: string | null;
  invoiceUrl: string | null;
  invoicePublicId: string | null;
  status: "ONGOING" | "COMPLETED";
  publishStatus: "DRAFT" | "PUBLISHED";
  featured: boolean;
  sortOrder: number;
  servicesUsed: string[];
  scopeItems: string[];
}

type Draft = Partial<Project>;
const blank: Draft = {
  title: "",
  category: "SOUND_INSTALLATIONS",
  status: "COMPLETED",
  publishStatus: "DRAFT",
  featured: false,
  sortOrder: 0,
  servicesUsed: [],
  scopeItems: [],
};
const lines = (s?: string) => (s ?? "").split("\n").map((x) => x.trim()).filter(Boolean);

export default function ProjectsPage() {
  const [rows, setRows] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<(Draft & { _services?: string; _scope?: string }) | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingInvoice, setUploadingInvoice] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const invoiceInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminApi.get<ListEnvelope<Project>>("/admin/projects", { pageSize: 100 });
    setRows(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function edit(p: Project) {
    setDraft({ ...p, _services: p.servicesUsed.join("\n"), _scope: p.scopeItems.join("\n") });
  }

  async function handleCoverUpload(file: File) {
    setUploadingCover(true);
    try {
      const { secure_url, public_id } = await uploadToCloudinary(file, "projects");
      setDraft((d) => d ? { ...d, coverImageUrl: secure_url, coverImagePublicId: public_id } : d);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setUploadingCover(false);
    }
  }

  async function handleInvoiceUpload(file: File) {
    setUploadingInvoice(true);
    try {
      const { secure_url, public_id } = await uploadToCloudinary(file, "invoices");
      setDraft((d) => d ? { ...d, invoiceUrl: secure_url, invoicePublicId: public_id } : d);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setUploadingInvoice(false);
    }
  }

  async function save() {
    if (!draft?.title) return;
    setBusy(true);
    setErr("");
    const payload = {
      title: draft.title,
      slug: draft.slug || undefined,
      category: draft.category,
      client: draft.client || undefined,
      location: draft.location || undefined,
      year: draft.year ? Number(draft.year) : undefined,
      summary: draft.summary || undefined,
      body: draft.body || undefined,
      coverImageUrl: draft.coverImageUrl || undefined,
      coverImagePublicId: draft.coverImagePublicId || undefined,
      invoiceUrl: draft.invoiceUrl || undefined,
      invoicePublicId: draft.invoicePublicId || undefined,
      status: draft.status,
      publishStatus: draft.publishStatus,
      featured: draft.featured ?? false,
      sortOrder: Number(draft.sortOrder ?? 0),
      servicesUsed: lines(draft._services),
      scopeItems: lines(draft._scope),
    };
    try {
      if (draft.id) await adminApi.patch(`/admin/projects/${draft.id}`, payload);
      else await adminApi.post("/admin/projects", payload);
      setDraft(null);
      void load();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this project?")) return;
    await adminApi.del(`/admin/projects/${id}`);
    void load();
  }

  return (
    <>
      <PageHead title="Projects" actions={<Button onClick={() => setDraft({ ...blank })}>New project</Button>} />

      <div className={list.tableWrap}>
        <table className={list.table}>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Year</th>
              <th>Status</th>
              <th>Visibility</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className={list.muted}>
                  Loading…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={6} className={list.muted}>
                  No projects yet.
                </td>
              </tr>
            ) : (
              rows.map((p) => (
                <tr key={p.id} onClick={() => edit(p)}>
                  <td className={list.strong}>
                    {p.title}
                    {p.featured && <Tag tone="info">&nbsp;featured</Tag>}
                    <div className={list.muted}>{p.client ?? p.location ?? ""}</div>
                  </td>
                  <td>{CAT_LABEL[p.category] ?? p.category}</td>
                  <td className={list.num}>{p.year ?? "—"}</td>
                  <td>
                    <Tag tone={p.status === "ONGOING" ? "warn" : "ok"}>{p.status.toLowerCase()}</Tag>
                  </td>
                  <td>
                    <Tag tone={p.publishStatus === "PUBLISHED" ? "ok" : "neutral"}>
                      {p.publishStatus.toLowerCase()}
                    </Tag>
                  </td>
                  <td className={list.rowActions} onClick={(e) => e.stopPropagation()}>
                    <Button size="sm" variant="danger" onClick={() => remove(p.id)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Drawer
        open={!!draft}
        onClose={() => setDraft(null)}
        title={draft?.id ? "Edit project" : "New project"}
        wide
        footer={
          <>
            <Button variant="ghost" onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button onClick={save} loading={busy} disabled={!draft?.title}>
              Save
            </Button>
          </>
        }
      >
        {draft && (
          <div className={list.formGrid}>
            <Field label="Title">
              <Input value={draft.title ?? ""} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </Field>
            <div className={list.formRow2}>
              <Field label="Category">
                <Select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
                  {CATEGORIES.map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Slug" hint="Leave blank to auto-generate from the title">
                <Input value={draft.slug ?? ""} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
              </Field>
            </div>
            <div className={list.formRow2}>
              <Field label="Client">
                <Input value={draft.client ?? ""} onChange={(e) => setDraft({ ...draft, client: e.target.value })} />
              </Field>
              <Field label="Location">
                <Input value={draft.location ?? ""} onChange={(e) => setDraft({ ...draft, location: e.target.value })} />
              </Field>
            </div>
            <div className={list.formRow2}>
              <Field label="Year">
                <Input
                  type="number"
                  value={draft.year ?? ""}
                  onChange={(e) => setDraft({ ...draft, year: e.target.value ? Number(e.target.value) : undefined })}
                />
              </Field>
              <Field label="Sort order">
                <Input
                  type="number"
                  value={draft.sortOrder ?? 0}
                  onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })}
                />
              </Field>
            </div>
            <Field label="Cover image">
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => coverInputRef.current?.click()}
                  loading={uploadingCover}
                  disabled={uploadingCover}
                >
                  {uploadingCover ? "Uploading…" : "Upload image"}
                </Button>
                {draft.coverImageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={draft.coverImageUrl}
                    alt="Cover preview"
                    style={{ height: 36, width: 54, objectFit: "cover", borderRadius: 6, border: "1px solid var(--a-line)" }}
                  />
                )}
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleCoverUpload(f); e.target.value = ""; }}
                />
              </div>
              <Input
                placeholder="…or paste a URL"
                value={draft.coverImageUrl ?? ""}
                onChange={(e) => setDraft({ ...draft, coverImageUrl: e.target.value, coverImagePublicId: "" })}
              />
            </Field>
            <Field label="Invoice PDF">
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => invoiceInputRef.current?.click()}
                  loading={uploadingInvoice}
                  disabled={uploadingInvoice}
                >
                  {uploadingInvoice ? "Uploading…" : "Upload PDF"}
                </Button>
                {draft.invoiceUrl && (
                  <>
                    <a href={draft.invoiceUrl} target="_blank" rel="noreferrer" style={{ fontSize: 12.5, color: "var(--a-accent)" }}>
                      View PDF
                    </a>
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, invoiceUrl: "", invoicePublicId: "" })}
                      style={{ fontSize: 12, color: "var(--a-danger)", background: "none", border: 0, cursor: "pointer", padding: 0 }}
                    >
                      Remove
                    </button>
                  </>
                )}
                <input
                  ref={invoiceInputRef}
                  type="file"
                  accept="application/pdf"
                  style={{ display: "none" }}
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleInvoiceUpload(f); e.target.value = ""; }}
                />
              </div>
            </Field>
            <Field label="Summary" hint="One line, shown on cards and index rows">
              <Input value={draft.summary ?? ""} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} />
            </Field>
            <Field label="Body" hint="Full case study. Separate paragraphs with a blank line.">
              <Textarea rows={6} value={draft.body ?? ""} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
            </Field>
            <div className={list.formRow2}>
              <Field label="Services used" hint="One per line">
                <Textarea
                  rows={4}
                  value={draft._services ?? ""}
                  onChange={(e) => setDraft({ ...draft, _services: e.target.value })}
                />
              </Field>
              <Field label="Scope of supply" hint="One per line">
                <Textarea
                  rows={4}
                  value={draft._scope ?? ""}
                  onChange={(e) => setDraft({ ...draft, _scope: e.target.value })}
                />
              </Field>
            </div>
            <div className={list.formRow2}>
              <Field label="Status">
                <Select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Project["status"] })}>
                  <option value="COMPLETED">Completed</option>
                  <option value="ONGOING">Ongoing</option>
                </Select>
              </Field>
              <Field label="Visibility">
                <Select
                  value={draft.publishStatus}
                  onChange={(e) => setDraft({ ...draft, publishStatus: e.target.value as Project["publishStatus"] })}
                >
                  <option value="DRAFT">Draft (hidden)</option>
                  <option value="PUBLISHED">Published (live)</option>
                </Select>
              </Field>
            </div>
            <Field label="Featured on homepage">
              <Select
                value={draft.featured ? "yes" : "no"}
                onChange={(e) => setDraft({ ...draft, featured: e.target.value === "yes" })}
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </Select>
            </Field>
            {err && <p style={{ color: "var(--a-danger)", fontSize: 12.5, margin: 0 }}>{err}</p>}
          </div>
        )}
      </Drawer>
    </>
  );
}
