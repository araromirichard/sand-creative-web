"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Drawer } from "@/components/admin/Drawer";
import list from "@/components/admin/list.module.scss";
import { Button, Field, PageHead, Tag, Textarea } from "@/components/admin/ui";
import { adminApi, type Envelope, type ListEnvelope } from "@/lib/admin-api";

interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  service: string | null;
  message: string;
  status: "NEW" | "READ" | "REPLIED" | "ARCHIVED";
  source: string | null;
  pagePath: string | null;
  adminNote: string | null;
  createdAt: string;
  repliedAt: string | null;
}

const STATUSES = ["", "NEW", "READ", "REPLIED", "ARCHIVED"] as const;
const tone = (s: string) =>
  s === "NEW" ? "info" : s === "REPLIED" ? "ok" : s === "ARCHIVED" ? "neutral" : "warn";
const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function EnquiriesInner() {
  const params = useSearchParams();
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState<Enquiry | null>(null);
  const [reply, setReply] = useState({ subject: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminApi.get<ListEnvelope<Enquiry>>("/admin/enquiries", {
      status: status || undefined,
      q: q || undefined,
      pageSize: 50,
    });
    setRows(res.data);
    setCounts(res.meta.statusCounts ?? {});
    setLoading(false);
  }, [status, q]);

  useEffect(() => {
    void load();
  }, [load]);

  const openId = params.get("open");
  useEffect(() => {
    if (!openId) return;
    adminApi.get<Envelope<Enquiry>>(`/admin/enquiries/${openId}`).then((r) => open(r.data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  async function open(e: Enquiry) {
    setCurrent(e);
    setReply({ subject: `Re: your enquiry to Sand Creative`, message: "" });
    if (e.status === "NEW") {
      await adminApi.get<Envelope<Enquiry>>(`/admin/enquiries/${e.id}`);
      void load();
    }
  }

  async function setStatusOf(id: string, next: Enquiry["status"]) {
    await adminApi.patch(`/admin/enquiries/${id}`, { status: next });
    setCurrent((c) => (c && c.id === id ? { ...c, status: next } : c));
    void load();
  }

  async function sendReply() {
    if (!current) return;
    setBusy(true);
    try {
      const r = await adminApi.post<Envelope<{ mailSkipped: boolean }>>(
        `/admin/enquiries/${current.id}/reply`,
        reply,
      );
      setFlash(r.data.mailSkipped ? "Marked replied (email not configured, nothing sent)" : "Reply sent");
      setCurrent((c) => (c ? { ...c, status: "REPLIED" } : c));
      setReply((x) => ({ ...x, message: "" }));
      void load();
    } catch (e) {
      setFlash((e as Error).message);
    } finally {
      setBusy(false);
      setTimeout(() => setFlash(""), 4000);
    }
  }

  return (
    <>
      <PageHead title="Enquiries" />

      <div className={list.toolbar}>
        <input
          className={`${list.search}`}
          placeholder="Search name, email, message…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ padding: "9px 11px", border: "1px solid var(--a-line)", borderRadius: 8, background: "#fff", font: "inherit", fontSize: 13 }}
        />
        <div className={list.filters}>
          {STATUSES.map((s) => (
            <button
              key={s || "all"}
              className={`${list.chip} ${status === s ? list["chip--on"] : ""}`}
              onClick={() => setStatus(s)}
            >
              {s ? `${s.toLowerCase()} ${counts[s] ? `(${counts[s]})` : ""}` : "all"}
            </button>
          ))}
        </div>
      </div>

      <div className={list.tableWrap}>
        <table className={list.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Service</th>
              <th>Received</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className={list.muted}>
                  Loading…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={4} className={list.muted}>
                  No enquiries.
                </td>
              </tr>
            ) : (
              rows.map((e) => (
                <tr key={e.id} onClick={() => open(e)}>
                  <td className={list.strong}>
                    {e.name}
                    <div className={list.muted}>{e.email}</div>
                  </td>
                  <td>{e.service ?? "General"}</td>
                  <td className={list.num}>{fmt(e.createdAt)}</td>
                  <td>
                    <Tag tone={tone(e.status)}>{e.status.toLowerCase()}</Tag>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Drawer open={!!current} onClose={() => setCurrent(null)} title={current?.name ?? ""} wide>
        {current && (
          <div className={list.formGrid}>
            <div className={list.formRow2}>
              <div>
                <div className={list.muted} style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: ".06em" }}>
                  Email
                </div>
                <a href={`mailto:${current.email}`}>{current.email}</a>
              </div>
              <div>
                <div className={list.muted} style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: ".06em" }}>
                  Phone
                </div>
                {current.phone ? <a href={`tel:${current.phone}`}>{current.phone}</a> : "—"}
              </div>
            </div>

            <div>
              <div className={list.muted} style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 4 }}>
                Message
              </div>
              <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{current.message}</p>
            </div>

            <div className={list.muted} style={{ fontSize: 12 }}>
              {current.service ?? "General"} · from {current.source ?? "site"} · {fmt(current.createdAt)}
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {(["READ", "REPLIED", "ARCHIVED"] as const).map((s) => (
                <Button key={s} size="sm" variant={current.status === s ? "primary" : "ghost"} onClick={() => setStatusOf(current.id, s)}>
                  {s.toLowerCase()}
                </Button>
              ))}
            </div>

            <hr style={{ border: 0, borderTop: "1px solid var(--a-line)" }} />

            <Field label="Reply subject">
              <input
                className=""
                style={{ padding: "9px 11px", border: "1px solid var(--a-line)", borderRadius: 8, background: "#fff", font: "inherit", fontSize: 13.5, width: "100%" }}
                value={reply.subject}
                onChange={(e) => setReply({ ...reply, subject: e.target.value })}
              />
            </Field>
            <Field label="Reply message" hint="Sends from the company address; also marks this enquiry as replied.">
              <Textarea rows={6} value={reply.message} onChange={(e) => setReply({ ...reply, message: e.target.value })} />
            </Field>
            {flash && <p style={{ color: "var(--a-ok)", fontSize: 12.5, margin: 0 }}>{flash}</p>}
            <div>
              <Button onClick={sendReply} loading={busy} disabled={reply.message.trim().length < 2}>
                Send reply
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}

export default function EnquiriesPage() {
  return (
    <Suspense fallback={<PageHead title="Enquiries" />}>
      <EnquiriesInner />
    </Suspense>
  );
}
