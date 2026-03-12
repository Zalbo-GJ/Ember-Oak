"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Field from "@/components/Field";
import { useAuth } from "@/lib/auth";
import { safeNext } from "@/lib/safeNext";

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setBusy(true);
        setError("");
        try {
          await login(String(f.get("username")), String(f.get("password")));
          router.push(next);
        } catch {
          setError("Wrong username or password.");
          setBusy(false);
        }
      }}
    >
      <h1 className="font-display text-4xl">Sign in</h1>
      <p className="text-sm text-muted">Demo account: <code>demo</code> / <code>demo12345</code></p>
      <Field label="Username" name="username" required autoComplete="username" />
      <Field label="Password" name="password" type="password" required autoComplete="current-password" />
      <p className="-mt-1 text-right text-sm"><Link href="/forgot-password" className="text-muted underline-offset-4 hover:text-ink hover:underline">Forgot password?</Link></p>
      {error && <p role="alert" className="text-sm text-ember">{error}</p>}
      <button disabled={busy} className="w-full rounded-full bg-ink py-3 font-medium text-cream disabled:opacity-50">
        {busy ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-center text-sm text-muted">
        New here? <Link href={`/register?next=${encodeURIComponent(next)}`} className="text-ink underline">Create an account</Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <Suspense><LoginForm /></Suspense>
    </div>
  );
}
