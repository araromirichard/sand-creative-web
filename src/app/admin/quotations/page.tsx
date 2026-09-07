"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Drawer } from "@/components/admin/Drawer";
import list from "@/components/admin/list.module.scss";
import { Button, Field, Input, PageHead, Select, Tag, Textarea } from "@/components/admin/ui";
import { adminApi, type Envelope, type ListEnvelope } from "@/lib/admin-api";

interface Item {
  id?: string;
  description: string;
  qty: number | string;
  unitCost: number | string;
  lineTotal?: string;
}
interface Quotation {
  id: string;
  number: string;
  status: "DRAFT" | "SENT" | "ACCEPTED" | "DECLINED" | "EXPIRED";
  clientName: string;
  clientAddress: string | null;
  clientPhone: string | null;
  clientEmail: string | null;
  subject: string;
  issueDate: string;
  validUntil: string | null;
  currency: string;
  vatRate: string;
  subtotal: string;
  vatAmount: string;
  total: string;
  notes: string | null;
  convertedInvoiceId?: string | null;
  items: Item[];
}
type Draft = Partial<Quotation> & { items: Item[] };

const naira = (v: string | number) => `₦${Number(v || 0).toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;
const tone = (s: string) =>
  s === "ACCEPTED" ? "ok" : s === "SENT" ? "info" : s === "DECLINED" || s === "EXPIRED" ? "danger" : "neutral";
const dateInput = (iso?: string | null) => (iso ? iso.slice(0, 10) : "");

const emptyDraft = (): Draft => ({
  clientName: "",
  subject: "",
  currency: "NGN",
  vatRate: "7.5",
  issueDate: dateInput(new Date().toISOString()),
  items: [{ description: "", qty: 1, unitCost: 0 }],
});

function QuotationsInner() {
  const params = useSearchParams();
  const [rows, setRows] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminApi.get<ListEnvelope<Quotation>>("/admin/quotations", {
      status: status || undefined,
      pageSize: 100,
    });
    setRows(res.data);
    setLoading(false);
  }, [status]);

  useEffect(() => {
    void load();
  }, [load]);

  const openId = params.get("open");
  useEffect(() => {
    if (openId) void openOne(openId);
  }, [openId]);

  async function openOne(id: string) {
    const res = await adminApi.get<Envelope<Quotation>>(`/admin/quotations/${id}`);
    const q = res.data;
    setDraft({
      ...q,
      issueDate: dateInput(q.issueDate),
      validUntil: dateInput(q.validUntil),
      items: q.items.map((i) => ({ ...i, qty: Number(i.qty), unitCost: Number(i.unitCost) })),
    });
  }

  const totals = useMemo(() => {
    if (!draft) return { subtotal: 0, vat: 0, total: 0 };
    const rate = Number(draft.vatRate || 0) / 100;
    const subtotal = draft.items.reduce((s, i) => s + Number(i.qty || 0) * Number(i.unitCost || 0), 0);
    const vat = subtotal * rate;
    return { subtotal, vat, total: subtotal + vat };
  }, [draft]);

  function setItem(idx: number, patch: Partial<Item>) {
    if (!draft) return;
    const items = draft.items.map((it, i) => (i === idx ? { ...it, ...patch } : it));
    setDraft({ ...draft, items });
  }
  function addItem() {
    if (!draft) return;
    setDraft({ ...draft, items: [...draft.items, { description: "", qty: 1, unitCost: 0 }] });
  }
  function removeItem(idx: number) {
    if (!draft) return;
    setDraft({ ...draft, items: draft.items.filter((_, i) => i !== idx) });
  }

  async function save() {
    if (!draft?.clientName || !draft.subject) return;
    setBusy(true);
    setErr("");
    const payload = {
      number: draft.number || undefined,
      status: draft.status || undefined,
      clientName: draft.clientName,
      clientAddress: draft.clientAddress || undefined,
      clientPhone: draft.clientPhone || undefined,
      clientEmail: draft.clientEmail || undefined,
      subject: draft.subject,
      issueDate: draft.issueDate ? new Date(draft.issueDate).toISOString() : undefined,
      validUntil: draft.validUntil ? new Date(draft.validUntil).toISOString() : undefined,
      currency: draft.currency || "NGN",
      vatRate: Number(draft.vatRate || 0),
      notes: draft.notes || undefined,
      items: draft.items
        .filter((i) => i.description.trim())
        .map((i) => ({ description: i.description, qty: Number(i.qty), unitCost: Number(i.unitCost) })),
    };
    try {
      let id = draft.id;
      if (id) await adminApi.patch(`/admin/quotations/${id}`, payload);
      else {
        const r = await adminApi.post<Envelope<Quotation>>("/admin/quotations", payload);
        id = r.data.id;
      }
      await openOne(id!);
      void load();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function send() {
    if (!draft?.id) return;
    const to = prompt("Send to which email?", draft.clientEmail ?? "");
    if (!to) return;
    setBusy(true);
    try {
      const r = await adminApi.post<Envelope<{ mailSkipped: boolean }>>(`/admin/quotations/${draft.id}/send`, { to });
      alert(r.data.mailSkipped ? "Email not configured — nothing sent, but marked as sent." : "Sent.");
      await openOne(draft.id);
      void load();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function convert() {
    if (!draft?.id) return;
    if (!confirm("Convert this quotation to an invoice?")) return;
    setBusy(true);
    try {
      const r = await adminApi.post<Envelope<{ invoiceId: string; number: string }>>(
        `/admin/quotations/${draft.id}/convert-to-invoice`,
        { dueInDays: 14 },
      );
      alert(`Invoice ${r.data.number} created.`);
      setDraft(null);
      void load();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHead title="Quotations" actions={<Button onClick={() => setDraft(emptyDraft())}>New quotation</Button>} />

      <div className={list.toolbar}>
        <div className={list.filters}>
          {["", "DRAFT", "SENT", "ACCEPTED", "DECLINED", "EXPIRED"].map((s) => (
            <button key={s || "all"} className={`${list.chip} ${status === s ? list["chip--on"] : ""}`} onClick={() => setStatus(s)}>
              {s ? s.toLowerCase() : "all"}
            </button>
          ))}
        </div>
      </div>

      <div className={list.tableWrap}>
        <table className={list.table}>
          <thead>
            <tr>
              <th>Number</th>
              <th>Client / scope</th>
              <th>Amount</th>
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
                  No quotations yet.
                </td>
              </tr>
            ) : (
              rows.map((q) => (
                <tr key={q.id} onClick={() => openOne(q.id)}>
                  <td className={list.num}>{q.number}</td>
                  <td>
                    <span className={list.strong}>{q.clientName}</span>
                    <div className={list.muted}>{q.subject}</div>
                  </td>
                  <td className={list.num}>{naira(q.total)}</td>
                  <td>
                    <Tag tone={tone(q.status)}>{q.status.toLowerCase()}</Tag>
                  </td>
                  <td className={list.rowActions} onClick={(e) => e.stopPropagation()}>
                    <Button size="sm" variant="ghost" onClick={() => window.open(`/api/admin/quotations/${q.id}/pdf`, "_blank")}>
                      PDF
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
        title={draft?.id ? `Quotation ${draft.number}` : "New quotation"}
        wide
        footer={
          <>
            {draft?.id && (
              <>
                <Button variant="ghost" onClick={() => window.open(`/api/admin/quotations/${draft.id}/pdf`, "_blank")}>
                  Preview PDF
                </Button>
                <Button variant="ghost" onClick={send} loading={busy}>
                  Send
                </Button>
                {!draft.convertedInvoiceId && (
                  <Button variant="ghost" onClick={convert} loading={busy}>
                    Convert to invoice
                  </Button>
                )}
              </>
            )}
            <Button onClick={save} loading={busy} disabled={!draft?.clientName || !draft?.subject}>
              Save
            </Button>
          </>
        }
      >
        {draft && (
          <div className={list.formGrid}>
            <div className={list.formRow2}>
              <Field label="Client name">
                <Input value={draft.clientName ?? ""} onChange={(e) => setDraft({ ...draft, clientName: e.target.value })} />
              </Field>
              <Field label="Client email">
                <Input value={draft.clientEmail ?? ""} onChange={(e) => setDraft({ ...draft, clientEmail: e.target.value })} />
              </Field>
            </div>
            <div className={list.formRow2}>
              <Field label="Client phone">
                <Input value={draft.clientPhone ?? ""} onChange={(e) => setDraft({ ...draft, clientPhone: e.target.value })} />
              </Field>
              <Field label="Number" hint="Blank = auto (SCS/…)">
                <Input value={draft.number ?? ""} onChange={(e) => setDraft({ ...draft, number: e.target.value })} />
              </Field>
            </div>
            <Field label="Client address">
              <Textarea rows={2} value={draft.clientAddress ?? ""} onChange={(e) => setDraft({ ...draft, clientAddress: e.target.value })} />
            </Field>
            <Field label="Subject" hint='Fills "QUOTATION FOR …"'>
              <Input value={draft.subject ?? ""} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} />
            </Field>
            <div className={list.formRow2}>
              <Field label="Issue date">
                <Input type="date" value={(draft.issueDate as string) ?? ""} onChange={(e) => setDraft({ ...draft, issueDate: e.target.value })} />
              </Field>
              <Field label="Valid until">
                <Input type="date" value={(draft.validUntil as string) ?? ""} onChange={(e) => setDraft({ ...draft, validUntil: e.target.value })} />
              </Field>
            </div>
            <div className={list.formRow2}>
              <Field label="VAT rate %">
                <Input value={draft.vatRate ?? "7.5"} onChange={(e) => setDraft({ ...draft, vatRate: e.target.value })} />
              </Field>
              {draft.id && (
                <Field label="Status">
                  <Select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Quotation["status"] })}>
                    {["DRAFT", "SENT", "ACCEPTED", "DECLINED", "EXPIRED"].map((s) => (
                      <option key={s} value={s}>
                        {s.toLowerCase()}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
            </div>

            <div>
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--a-muted)" }}>
                Line items
              </span>
              <table className={list.itemsTable}>
                <thead>
                  <tr>
                    <th style={{ width: "50%" }}>Description</th>
                    <th>Qty</th>
                    <th>Unit cost</th>
                    <th>Total</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {draft.items.map((it, idx) => (
                    <tr key={idx}>
                      <td>
                        <Input value={it.description} onChange={(e) => setItem(idx, { description: e.target.value })} />
                      </td>
                      <td>
                        <Input type="number" value={it.qty} onChange={(e) => setItem(idx, { qty: e.target.value })} />
                      </td>
                      <td>
                        <Input type="number" value={it.unitCost} onChange={(e) => setItem(idx, { unitCost: e.target.value })} />
                      </td>
                      <td className={list.num}>{naira(Number(it.qty || 0) * Number(it.unitCost || 0))}</td>
                      <td>
                        <Button size="sm" variant="subtle" onClick={() => removeItem(idx)} disabled={draft.items.length === 1}>
                          ✕
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Button size="sm" variant="ghost" onClick={addItem} style={{ marginTop: 8 }}>
                + Add item
              </Button>
              <div className={list.totals}>
                <span>Subtotal {naira(totals.subtotal)}</span>
                <span>
                  VAT ({draft.vatRate}%) {naira(totals.vat)}
                </span>
                <b>Total {naira(totals.total)}</b>
              </div>
            </div>

            <Field label="Notes / terms" hint="Blank uses the default bank block + tax line">
              <Textarea rows={3} value={draft.notes ?? ""} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
            </Field>
            {err && <p style={{ color: "var(--a-danger)", fontSize: 12.5, margin: 0 }}>{err}</p>}
            {!draft.id && <p className={list.muted} style={{ fontSize: 12 }}>Save first, then you can preview the PDF, send or convert.</p>}
          </div>
        )}
      </Drawer>
    </>
  );
}

export default function QuotationsPage() {
  return (
    <Suspense fallback={<PageHead title="Quotations" />}>
      <QuotationsInner />
    </Suspense>
  );
}
