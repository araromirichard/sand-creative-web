"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Drawer } from "@/components/admin/Drawer";
import list from "@/components/admin/list.module.scss";
import { Button, Field, Input, PageHead, Select, Tag, Textarea } from "@/components/admin/ui";
import { adminApi, uploadToCloudinary, type Envelope } from "@/lib/admin-api";

interface Promotion {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  imagePublicId: string | null;
  badge: string | null;
  ctaLabel: string | null;
  ctaUrl: string | null;
  startsAt: string | null;
  endsAt: string | null;
  active: boolean;
  sortOrder: number;
}

type Draft = Partial<Promotion>;

const blank: Draft = { title: "", active: true, sortOrder: 0 };
const dateInput = (iso?: string | null) => (iso ? iso.slice(0, 10) : "");
const toIso = (d: string) => (d ? new Date(d).toISOString() : undefined);

export default function PromotionsPage() {
  const [rows, setRows] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [uploadingFlyer, setUploadingFlyer] = useState(false);
  const flyerInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminApi.get<Envelope<Promotion[]>>("/admin/promotions");
    setRows(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleFlyerUpload(file: File) {
    setUploadingFlyer(true);
    try {
      const { secure_url, public_id } = await uploadToCloudinary(file, "promotions");
      setDraft((d) => d ? { ...d, imageUrl: secure_url, imagePublicId: public_id } : d);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setUploadingFlyer(false);
    }
  }

  async function save() {
    if (!draft?.title) return;
    setBusy(true);
    setErr("");
    const payload = {
      title: draft.title,
      description: draft.description || undefined,
      imageUrl: draft.imageUrl || undefined,
      imagePublicId: draft.imagePublicId || undefined,
      badge: draft.badge || undefined,
      ctaLabel: draft.ctaLabel || undefined,
      ctaUrl: draft.ctaUrl || undefined,
      startsAt: draft.startsAt ? toIso(draft.startsAt as string) : undefined,
      endsAt: draft.endsAt ? toIso(draft.endsAt as string) : undefined,
      active: draft.active ?? true,
      sortOrder: Number(draft.sortOrder ?? 0),
    };
    try {
      if (draft.id) await adminApi.patch(`/admin/promotions/${draft.id}`, payload);
      else await adminApi.post("/admin/promotions", payload);
      setDraft(null);
      void load();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this promotion?")) return;
    await adminApi.del(`/admin/promotions/${id}`);
    void load();
  }

  const isLive = (p: Promotion) =>
    p.active && (!p.endsAt || new Date(p.endsAt) > new Date()) && (!p.startsAt || new Date(p.startsAt) < new Date());

  return (
    <>
      <PageHead
        title="Promotions"
        actions={<Button onClick={() => setDraft({ ...blank })}>New promotion</Button>}
      />

      <div className={list.tableWrap}>
        <table className={list.table}>
          <thead>
            <tr>
              <th>Title</th>
              <th>Badge</th>
              <th>Ends</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className={list.muted}>
                  Loading…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={5} className={list.muted}>
                  No promotions yet.
                </td>
              </tr>
            ) : (
              rows.map((p) => (
                <tr key={p.id} onClick={() => setDraft({ ...p, startsAt: dateInput(p.startsAt), endsAt: dateInput(p.endsAt) })}>
                  <td className={list.strong}>{p.title}</td>
                  <td>{p.badge ?? "—"}</td>
                  <td className={list.num}>
                    {p.endsAt ? new Date(p.endsAt).toLocaleDateString("en-GB") : "no end"}
                  </td>
                  <td>{isLive(p) ? <Tag tone="ok">live</Tag> : <Tag tone="neutral">off</Tag>}</td>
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
        title={draft?.id ? "Edit promotion" : "New promotion"}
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
            <Field label="Description">
              <Textarea
                value={draft.description ?? ""}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </Field>
            <div className={list.formRow2}>
              <Field label="Badge" hint='e.g. "50% deposit"'>
                <Input value={draft.badge ?? ""} onChange={(e) => setDraft({ ...draft, badge: e.target.value })} />
              </Field>
              <Field label="Sort order">
                <Input
                  type="number"
                  value={draft.sortOrder ?? 0}
                  onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })}
                />
              </Field>
            </div>
            <Field label="Promo flyer">
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => flyerInputRef.current?.click()}
                  loading={uploadingFlyer}
                  disabled={uploadingFlyer}
                >
                  {uploadingFlyer ? "Uploading…" : "Upload flyer"}
                </Button>
                {draft.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={draft.imageUrl}
                    alt="Flyer preview"
                    style={{ height: 36, width: 54, objectFit: "cover", borderRadius: 6, border: "1px solid var(--a-line)" }}
                  />
                )}
                <input
                  ref={flyerInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFlyerUpload(f); e.target.value = ""; }}
                />
              </div>
              <Input
                placeholder="…or paste a URL"
                value={draft.imageUrl ?? ""}
                onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
              />
            </Field>
            <div className={list.formRow2}>
              <Field label="CTA label">
                <Input value={draft.ctaLabel ?? ""} onChange={(e) => setDraft({ ...draft, ctaLabel: e.target.value })} />
              </Field>
              <Field label="CTA link">
                <Input value={draft.ctaUrl ?? ""} onChange={(e) => setDraft({ ...draft, ctaUrl: e.target.value })} />
              </Field>
            </div>
            <div className={list.formRow2}>
              <Field label="Starts">
                <Input
                  type="date"
                  value={(draft.startsAt as string) ?? ""}
                  onChange={(e) => setDraft({ ...draft, startsAt: e.target.value })}
                />
              </Field>
              <Field label="Ends">
                <Input
                  type="date"
                  value={(draft.endsAt as string) ?? ""}
                  onChange={(e) => setDraft({ ...draft, endsAt: e.target.value })}
                />
              </Field>
            </div>
            <Field label="Active">
              <Select
                value={draft.active ? "yes" : "no"}
                onChange={(e) => setDraft({ ...draft, active: e.target.value === "yes" })}
              >
                <option value="yes">Yes, show it</option>
                <option value="no">No, hidden</option>
              </Select>
            </Field>
            {err && <p style={{ color: "var(--a-danger)", fontSize: 12.5, margin: 0 }}>{err}</p>}
          </div>
        )}
      </Drawer>
    </>
  );
}
