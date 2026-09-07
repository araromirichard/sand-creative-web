"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { adminApi, ApiError } from "@/lib/admin-api";
import styles from "./login.module.scss";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/admin";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await adminApi.post("/auth/login", { email, password });
      router.replace(next.startsWith("/admin") ? next : "/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not sign in");
      setBusy(false);
    }
  }

  return (
    <div className={styles.login}>
      <div className={styles.login__card}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/sand-lockup-dark.png" alt="Sand Creative Studios" className={styles.login__logo} />
        <h1 className={styles.login__title}>Back office sign in</h1>
        <form className={styles.login__form} onSubmit={submit}>
          <label className={styles.login__field}>
            <span>Email</span>
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className={styles.login__field}>
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && <p className={styles.login__error}>{error}</p>}
          <button type="submit" className={styles.login__submit} disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className={styles.login} />}>
      <LoginForm />
    </Suspense>
  );
}
