"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Drawer } from "@/components/admin/Drawer";
import list from "@/components/admin/list.module.scss";
import { Button, Field, Input, PageHead, Select, Tag, Textarea } from "@/components/admin/ui";
import { adminApi, type Envelope, type ListEnvelope } from "@/lib/admin-api";

interface Item {
  description: string;
  qty: number | string;
  unitCost: number | string;
}
interface Invoice {
  id: string;
  number: string;
  status: "DRAFT" | "SENT" | "PARTIALLY_PAID" | "PAID" | "OVERDUE" | "VOID";
  quotationId: string | null;
  quotationNumber: string | null;
  clientName: string;
  clientEmail: string | null;
  clientPhone: string | null;
  clientAddress: string | null;
  subject: string;
  issueDate: string;
  dueDate: string | null;
  vatRate: string;
  total: string;
  amountPaid: string;
  notes: string | null;
  items: Item[];
}
interface QuotationOption {
  id: string;
  number: string;
  clientName: string;
  subject: string;
}
type Draft = Partial<Invoice> & { items: Item[] };

const naira = (v: string | number) => `₦${Number(v || 0).toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;
const tone = (s: string) =>
  s === "PAID" ? "ok" : s === "SENT" || s === "PARTIALLY_PAID" ? "info" : s === "OVERDUE" || s === "VOID" ? "danger" : "neutral";
const di = (iso?: string | null) => (iso ? iso.slice(0, 10) : "");
const emptyDraft = (): Draft => ({
  clientName: "",
  subject: "",
  vatRate: "7.5",
  issueDate: di(new Date().toISOString()),
  quotationId: null,
  quotationNumber: null,
  items: [{ description: "", qty: 1, unitCost: 0 }],
});

function paymentLabel(amountPaid: string | number | undefined, total: number) {
  const paid = Number(amountPaid || 0);
  if (paid <= 0) return { label: "Pending", tone: "neutral" as const };
  if (paid < total - 0.005) return { label: "Partial Payment", tone: "info" as const };
  return { label: "Paid", tone: "ok" as const };
}

function InvoicesInner() {
  const params = useSearchParams();
  const [rows, setRows] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [quotationOptions, setQuotationOptions] = useState<QuotationOption[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminApi.get<ListEnvelope<Invoice>>("/admin/invoices", { status: status || undefined, pageSize: 100 });
    setRows(res.data);
    setLoading(false);
  }, [status]);
  useEffect(() => {
    void load();
  }, [load]);

  // Load quotation options once on mount for the picker
  useEffect(() => {
    adminApi
      .get<ListEnvelope<QuotationOption>>("/admin/quotations", { pageSize: 100 })
      .then((r) => setQuotationOptions(r.data))
      .catch(() => {});
  }, []);

  const openId = params.get("open");
  useEffect(() => {
    if (openId) void openOne(openId);
  }, [openId]);

  async function openOne(id: string) {
    const r = await adminApi.get<Envelope<Invoice>>(`/admin/invoices/${id}`);
    const inv = r.data;
    setDraft({
      ...inv,
      issueDate: di(inv.issueDate),
      dueDate: di(inv.dueDate),
      items: inv.items.map((i) => ({ ...i, qty: Number(i.qty), unitCost: Number(i.unitCost) })),
    });
  }

  const totals = useMemo(() => {
    if (!draft) return { subtotal: 0, vat: 0, total: 0 };
    const rate = Number(draft.vatRate || 0) / 100;
    const subtotal = draft.items.reduce((s, i) => s + Number(i.qty || 0) * Number(i.unitCost || 0), 0);
    return { subtotal, vat: subtotal * rate, total: subtotal * (1 + rate) };
  }, [draft]);

  const setItem = (i: number, p: Partial<Item>) =>
    draft && setDraft({ ...draft, items: draft.items.map((it, x) => (x === i ? { ...it, ...p } : it)) });

  async function save() {
    if (!draft?.clientName || !draft.subject) return;
    setBusy(true);
    setErr("");
    const payload = {
      number: draft.number || undefined,
      status: draft.status || undefined,
      quotationId: draft.quotationId ?? null,
      clientName: draft.clientName,
      clientEmail: draft.clientEmail || undefined,
      clientPhone: draft.clientPhone || undefined,
      clientAddress: draft.clientAddress || undefined,
      subject: draft.subject,
      issueDate: draft.issueDate ? new Date(draft.issueDate).toISOString() : undefined,
      dueDate: draft.dueDate ? new Date(draft.dueDate).toISOString() : undefined,
      vatRate: Number(draft.vatRate || 0),
      notes: draft.notes || undefined,
      items: draft.items
        .filter((i) => i.description.trim())
        .map((i) => ({ description: i.description, qty: Number(i.qty), unitCost: Number(i.unitCost) })),
    };
    try {
      let id = draft.id;
      if (id) await adminApi.patch(`/admin/invoices/${id}`, payload);
      else {
        const r = await adminApi.post<Envelope<Invoice>>("/admin/invoices", payload);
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

  async function recordPayment() {
    if (!draft?.id) return;
    const amount = Number(prompt("Payment amount received?", "0"));
    if (!amount || amount <= 0) return;
    await adminApi.post(`/admin/invoices/${draft.id}/payments`, { amount });
    await openOne(draft.id);
    void load();
  }
  async function send() {
    if (!draft?.id) return;
    const to = prompt("Send to which email?", draft.clientEmail ?? "");
    if (!to) return;
    const r = await adminApi.post<Envelope<{ mailSkipped: boolean }>>(`/admin/invoices/${draft.id}/send`, { to });
    alert(r.data.mailSkipped ? "Email not configured — marked sent, nothing delivered." : "Sent.");
    await openOne(draft.id);
    void load();
  }

  const pmtStatus = draft ? paymentLabel(draft.amountPaid, totals.total) : null;

  return (
    <>
      <PageHead title="Invoices" actions={<Button onClick={() => setDraft(emptyDraft())}>New invoice</Button>} />

      <div className={list.toolbar}>
        <div className={list.filters}>
          {["", "DRAFT", "SENT", "PARTIALLY_PAID", "PAID", "OVERDUE", "VOID"].map((s) => (
            <button key={s || "all"} className={`${list.chip} ${status === s ? list["chip--on"] : ""}`} onClick={() => setStatus(s)}>
              {s ? s.toLowerCase().replace("_", " ") : "all"}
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
              <th>Total</th>
              <th>Paid</th>
              <th>Status</th>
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
                  No invoices yet. Create one, or convert an accepted quotation.
                </td>
              </tr>
            ) : (
              rows.map((inv) => (
                <tr key={inv.id} onClick={() => openOne(inv.id)}>
                  <td className={list.num}>{inv.number}</td>
                  <td>
                    <span className={list.strong}>{inv.clientName}</span>
                    <div className={list.muted}>{inv.subject}</div>
                    {inv.quotationNumber && <div className={list.muted}>Quotation: {inv.quotationNumber}</div>}
                  </td>
                  <td className={list.num}>{naira(inv.total)}</td>
                  <td className={list.num}>{naira(inv.amountPaid)}</td>
                  <td>
                    <Tag tone={tone(inv.status)}>{inv.status.toLowerCase().replace("_", " ")}</Tag>
                  </td>
                  <td className={list.rowActions} onClick={(e) => e.stopPropagation()}>
                    <Button size="sm" variant="ghost" onClick={() => window.open(`/api/admin/invoices/${inv.id}/pdf`, "_blank")}>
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
        title={draft?.id ? `Invoice ${draft.number}` : "New invoice"}
        wide
        footer={
          <>
            {draft?.id && (
              <>
                <Button variant="ghost" onClick={() => window.open(`/api/admin/invoices/${draft.id}/pdf`, "_blank")}>
                  Preview PDF
                </Button>
                <Button variant="ghost" onClick={send}>
                  Send
                </Button>
                <Button variant="ghost" onClick={recordPayment}>
                  Record payment
                </Button>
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
            {/* Payment status indicator — only shown for saved invoices */}
            {draft.id && pmtStatus && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--a-muted)" }}>
                  Payment status
                </span>
                <Tag tone={pmtStatus.tone}>{pmtStatus.label}</Tag>
              </div>
            )}

            {/* Linked quotation picker */}
            <Field label="Linked quotation" hint="Optional — tag this invoice to a quotation">
              <Select
                value={draft.quotationId ?? ""}
                onChange={(e) => setDraft({ ...draft, quotationId: e.target.value || null })}
              >
                <option value="">— none —</option>
                {quotationOptions.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.number} · {q.clientName} — {q.subject}
                  </option>
                ))}
              </Select>
            </Field>

            <div className={list.formRow2}>
              <Field label="Client name">
                <Input value={draft.clientName ?? ""} onChange={(e) => setDraft({ ...draft, clientName: e.target.value })} />
              </Field>
              <Field label="Client email">
                <Input value={draft.clientEmail ?? ""} onChange={(e) => setDraft({ ...draft, clientEmail: e.target.value })} />
              </Field>
            </div>
            <Field label="Subject">
              <Input value={draft.subject ?? ""} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} />
            </Field>
            <div className={list.formRow2}>
              <Field label="Issue date">
                <Input type="date" value={(draft.issueDate as string) ?? ""} onChange={(e) => setDraft({ ...draft, issueDate: e.target.value })} />
              </Field>
              <Field label="Due date">
                <Input type="date" value={(draft.dueDate as string) ?? ""} onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })} />
              </Field>
            </div>
            <div className={list.formRow2}>
              <Field label="VAT rate %">
                <Input value={draft.vatRate ?? "7.5"} onChange={(e) => setDraft({ ...draft, vatRate: e.target.value })} />
              </Field>
              {draft.id && (
                <Field label="Status">
                  <Select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Invoice["status"] })}>
                    {["DRAFT", "SENT", "PARTIALLY_PAID", "PAID", "OVERDUE", "VOID"].map((s) => (
                      <option key={s} value={s}>
                        {s.toLowerCase().replace("_", " ")}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
            </div>

            <div>
              <table className={list.itemsTable}>
                <thead>
                  <tr>
                    <th style={{ width: "52%" }}>Description</th>
                    <th>Qty</th>
                    <th>Unit cost</th>
                    <th>Total</th>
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
                    </tr>
                  ))}
                </tbody>
              </table>
              <Button
                size="sm"
                variant="ghost"
                style={{ marginTop: 8 }}
                onClick={() => setDraft({ ...draft, items: [...draft.items, { description: "", qty: 1, unitCost: 0 }] })}
              >
                + Add item
              </Button>
              <div className={list.totals}>
                <span>Subtotal {naira(totals.subtotal)}</span>
                <span>VAT {naira(totals.vat)}</span>
                <b>Total {naira(totals.total)}</b>
                {draft.id && <span>Paid {naira(draft.amountPaid ?? 0)}</span>}
              </div>
            </div>

            <Field label="Notes / terms">
              <Textarea rows={3} value={draft.notes ?? ""} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
            </Field>
            {err && <p style={{ color: "var(--a-danger)", fontSize: 12.5, margin: 0 }}>{err}</p>}
          </div>
        )}
      </Drawer>
    </>
  );
}

export default function InvoicesPage() {
  return (
    <Suspense fallback={<PageHead title="Invoices" />}>
      <InvoicesInner />
    </Suspense>
  );
}
