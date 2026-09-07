"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, PageHead, Tag } from "@/components/admin/ui";
import { adminApi, type Envelope } from "@/lib/admin-api";
import styles from "./overview.module.scss";

interface Overview {
  stats: {
    enquiriesThisMonth: number;
    newEnquiries: number;
    ongoingProjects: number;
    openQuotations: number;
    quotationPipeline: string;
    outstandingInvoices: string;
    livePromotions: number;
  };
  recentEnquiries: {
    id: string;
    name: string;
    service: string | null;
    status: string;
    createdAt: string;
  }[];
  recentQuotations: {
    id: string;
    number: string;
    clientName: string;
    total: string;
    status: string;
    issueDate: string;
  }[];
}

const naira = (v: string | number) =>
  `₦${Number(v).toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;

const enquiryTone = (s: string) =>
  s === "NEW" ? "info" : s === "REPLIED" ? "ok" : s === "ARCHIVED" ? "neutral" : "warn";

export default function OverviewPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    adminApi
      .get<Envelope<Overview>>("/admin/dashboard/overview")
      .then((r) => setData(r.data))
      .catch((e) => setErr(e.message));
  }, []);

  if (err) return <p className={styles.err}>{err}</p>;
  if (!data) return <p className={styles.loading}>Loading…</p>;

  const s = data.stats;
  const stats = [
    { label: "Enquiries this month", value: s.enquiriesThisMonth, sub: `${s.newEnquiries} unread` },
    { label: "Active projects", value: s.ongoingProjects, sub: "ongoing" },
    { label: "Open quotations", value: s.openQuotations, sub: `${naira(s.quotationPipeline)} pipeline` },
    { label: "Outstanding invoices", value: naira(s.outstandingInvoices), sub: "unpaid" },
    { label: "Live promotions", value: s.livePromotions, sub: "" },
  ];

  return (
    <>
      <PageHead title="Overview" />

      <div className={styles.stats}>
        {stats.map((st) => (
          <Card key={st.label} className={styles.stat}>
            <span className={styles.stat__label}>{st.label}</span>
            <span className={styles.stat__value}>{st.value}</span>
            {st.sub && <span className={styles.stat__sub}>{st.sub}</span>}
          </Card>
        ))}
      </div>

      <div className={styles.grid}>
        <Card>
          <div className={styles.panelHead}>
            <h2>Recent enquiries</h2>
            <Link href="/admin/enquiries">View all</Link>
          </div>
          {data.recentEnquiries.length === 0 ? (
            <p className={styles.panelEmpty}>No enquiries yet.</p>
          ) : (
            <ul className={styles.rows}>
              {data.recentEnquiries.map((e) => (
                <li key={e.id}>
                  <Link href={`/admin/enquiries?open=${e.id}`}>
                    <span className={styles.rowMain}>{e.name}</span>
                    <span className={styles.rowSub}>{e.service ?? "General"}</span>
                    <Tag tone={enquiryTone(e.status)}>{e.status.toLowerCase()}</Tag>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className={styles.panelHead}>
            <h2>Recent quotations</h2>
            <Link href="/admin/quotations">View all</Link>
          </div>
          {data.recentQuotations.length === 0 ? (
            <p className={styles.panelEmpty}>No quotations yet.</p>
          ) : (
            <ul className={styles.rows}>
              {data.recentQuotations.map((q) => (
                <li key={q.id}>
                  <Link href={`/admin/quotations?open=${q.id}`}>
                    <span className={styles.rowMain}>{q.clientName}</span>
                    <span className={styles.rowSub}>{q.number}</span>
                    <span className={styles.rowAmount}>{naira(q.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
