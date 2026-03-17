"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Field from "@/components/Field";
import { api } from "@/lib/api";

function ResetForm() {
  const params = useSearchParams();
  const uid = params.get("uid");
  const token = params.get("token");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!uid || !token) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-4xl">Link incomplete</h1>
        <p className="text-muted">This reset link is missing information. Request a new one and use the full link from the email.</p>
        <Link href="/forgot-password" className="inline-block text-sm text-ink underline">Request a new link</Link>
      </div>
    );
  }

  if (done) {
    return (
      <div role="status" className="space-y-4">
        <h1 className="font-display text-4xl">Password updated</h1>
        <p className="text-muted">You can now sign in with your new password.</p>
        <Link href="/login" className="inline-flex min-h-12 items-center rounded-full bg-ink px-7 text-sm font-medium text-cream">Sign in</Link>
      </div>
    );
  }

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        if (f.get("new_password") !== f.get("confirm")) {
          setError("The passwords don't match.");
          return;
        }
        setBusy(true);
        setError("");
        try {
          await api("/auth/password/reset/confirm/", { method: "POST", body: JSON.stringify({ uid, token, new_password: f.get("new_password") }) });
          setDone(true);
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <h1 className="font-display text-4xl">Choose a new password</h1>
      <Field label="New password" name="new_password" type="password" required minLength={8} autoComplete="new-password" />
      <Field label="Confirm new password" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
      {error && (
        <p role="alert" className="text-sm text-ember">
          {error} {error.includes("expired") && <Link href="/forgot-password" className="underline">Request a new link</Link>}
        </p>
      )}
      <button disabled={busy} className="w-full rounded-full bg-ink py-3 font-medium text-cream disabled:opacity-50">
        {busy ? "Saving…" : "Set new password"}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <Suspense><ResetForm /></Suspense>
    </div>
  );
}
