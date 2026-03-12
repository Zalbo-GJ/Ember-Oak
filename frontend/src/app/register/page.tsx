"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Field from "@/components/Field";
import { useAuth } from "@/lib/auth";
import { safeNext } from "@/lib/safeNext";

function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
        setBusy(true);
        setError("");
        try {
          await register({ username: f.username, email: f.email, first_name: f.first_name, password: f.password });
          router.push(next);
        } catch (err) {
          setError((err as Error).message);
          setBusy(false);
        }
      }}
    >
      <h1 className="font-display text-4xl">Create account</h1>
      <Field label="First name" name="first_name" autoComplete="given-name" />
      <Field label="Username" name="username" required autoComplete="username" />
      <Field label="Email" name="email" type="email" required autoComplete="email" />
      <Field label="Password" name="password" type="password" required minLength={8} autoComplete="new-password" />
      {error && <p role="alert" className="text-sm text-ember">{error}</p>}
      <button disabled={busy} className="w-full rounded-full bg-ink py-3 font-medium text-cream disabled:opacity-50">
        {busy ? "Creating…" : "Create account"}
      </button>
      <p className="text-center text-sm text-muted">
        Have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} className="text-ink underline">Sign in</Link>
      </p>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <Suspense><RegisterForm /></Suspense>
    </div>
  );
}
