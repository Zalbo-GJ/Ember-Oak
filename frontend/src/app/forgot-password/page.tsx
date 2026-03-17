"use client";

import Link from "next/link";
import { useState } from "react";
import Field from "@/components/Field";
import { api } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      {sent ? (
        <div role="status" className="space-y-4">
          <h1 className="font-display text-4xl">Check your inbox</h1>
          <p className="text-muted">If that email has an Ember &amp; Oak account, a link to reset your password is on its way. It works once and expires in 3 days.</p>
          <Link href="/login" className="inline-block text-sm text-ink underline">Back to sign in</Link>
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            try {
              await api("/auth/password/reset/", { method: "POST", body: JSON.stringify({ email: new FormData(e.currentTarget).get("email") }) });
              setSent(true);
            } catch (err) {
              setError((err as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <h1 className="font-display text-4xl">Forgot password?</h1>
          <p className="text-sm text-muted">Enter the email on your account and we&rsquo;ll send you a reset link.</p>
          <Field label="Email" name="email" type="email" required autoComplete="email" />
          {error && <p role="alert" className="text-sm text-ember">{error}</p>}
          <button disabled={busy} className="w-full rounded-full bg-ink py-3 font-medium text-cream disabled:opacity-50">
            {busy ? "Sending…" : "Send reset link"}
          </button>
          <p className="text-center text-sm text-muted">
            Remembered it? <Link href="/login" className="text-ink underline">Sign in</Link>
          </p>
        </form>
      )}
    </div>
  );
}
