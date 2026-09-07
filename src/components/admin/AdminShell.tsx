"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { adminApi, type Envelope } from "@/lib/admin-api";
import styles from "./AdminShell.module.scss";

interface Me {
  id: string;
  email: string;
  name: string;
  role: string;
}

const NAV = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/promotions", label: "Promotions" },
  { href: "/admin/quotations", label: "Quotations" },
  { href: "/admin/invoices", label: "Invoices" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [open, setOpen] = useState(false);

  const isLogin = pathname === "/admin/login";

  useEffect(() => {
    if (isLogin) return;
    adminApi
      .get<Envelope<Me>>("/auth/me")
      .then((r) => setMe(r.data))
      .catch(() => router.replace("/admin/login"));
  }, [isLogin, router]);

  useEffect(() => setOpen(false), [pathname]);

  if (isLogin) return <div className={`admin ${styles.admin}`}>{children}</div>;

  async function logout() {
    await adminApi.post("/auth/logout").catch(() => {});
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className={`admin ${styles.admin} ${styles.shell}`}>
      <aside className={`${styles.sidebar} ${open ? styles["sidebar--open"] : ""}`}>
        <div className={styles.sidebar__brand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/sand-lockup-light.png"
            alt="Sand Creative Studios"
            className={styles.sidebar__logo}
          />
          <span className={styles.sidebar__sub}>Back office</span>
        </div>
        <nav className={styles.sidebar__nav}>
          {NAV.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.sidebar__link} ${active ? styles["sidebar__link--active"] : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className={styles.sidebar__foot}>
          <div className={styles.sidebar__user}>
            <span>{me?.name ?? "…"}</span>
            <span className={styles.sidebar__email}>{me?.email}</span>
          </div>
          <button className={styles.sidebar__logout} onClick={logout}>
            Sign out
          </button>
          <Link href="/" className={styles.sidebar__site}>
            View site ↗
          </Link>
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <button className={styles.topbar__burger} onClick={() => setOpen((v) => !v)} aria-label="Menu">
            <span />
            <span />
            <span />
          </button>
          <span className={styles.topbar__crumb}>
            {NAV.find((n) => (n.exact ? pathname === n.href : pathname.startsWith(n.href)))?.label ?? "Admin"}
          </span>
        </header>
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
