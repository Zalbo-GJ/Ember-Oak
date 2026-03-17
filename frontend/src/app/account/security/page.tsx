"use client";

import { useState } from "react";
import SaveButton, { type SaveState } from "@/components/account/SaveButton";
import Field from "@/components/Field";
import { useAuth } from "@/lib/auth";

export default function SecurityPage() {
  const { authApi } = useAuth();
  const [state, setState] = useState<SaveState>("idle");
  const [error, setError] = useState("");

  return (
    <section aria-labelledby="pw-heading" className="max-w-md">
      <h2 id="pw-heading" className="font-display text-2xl">Change password</h2>
      <p className="mt-1 text-sm text-muted">Use at least 8 characters. Avoid common words and all-number passwords.</p>
      <form
        className="mt-6 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const f = new FormData(form);
          if (f.get("new_password") !== f.get("confirm")) {
            setError("The new passwords don't match.");
            return;
          }
          setState("saving");
          setError("");
          try {
            await authApi("/auth/password/change/", {
              method: "POST",
              body: JSON.stringify({ current_password: f.get("current_password"), new_password: f.get("new_password") }),
            });
            form.reset();
            setState("saved");
            setTimeout(() => setState("idle"), 2500);
          } catch (err) {
            setError((err as Error).message);
            setState("idle");
          }
        }}
      >
        <Field label="Current password" name="current_password" type="password" required autoComplete="current-password" />
        <Field label="New password" name="new_password" type="password" required minLength={8} autoComplete="new-password" />
        <Field label="Confirm new password" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
        {error && <p role="alert" className="rounded-xl bg-ember/10 p-3 text-sm text-ember">{error}</p>}
        <SaveButton state={state}>Update password</SaveButton>
        <p className="sr-only" aria-live="polite">{state === "saved" ? "Password updated" : ""}</p>
      </form>
    </section>
  );
}
