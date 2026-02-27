"use client";

import { useState } from "react";
import { api } from "@/lib/api";

export default function Newsletter({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const dark = tone === "dark";

  if (state === "done") {
    return (
      <p role="status" className={`font-display text-xl italic ${dark ? "text-gold" : "text-ember"}`}>
        You&apos;re on the list. First pour is on us.
      </p>
    );
  }

  return (
    <form
      className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
      onSubmit={async (e) => {
        e.preventDefault();
        setState("busy");
        const email = String(new FormData(e.currentTarget).get("email"));
        try {
          await api("/newsletter/", { method: "POST", body: JSON.stringify({ email }) });
          setState("done");
        } catch {
          setState("error");
        }
      }}
    >
      <label className="flex-1">
        <span className="sr-only">Email address</span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          className={`w-full rounded-full border px-5 py-3 text-sm transition-colors ${
            dark
              ? "border-cream/25 bg-transparent text-cream placeholder:text-cream/50 focus-visible:border-gold"
              : "border-line bg-paper text-ink placeholder:text-muted"
          }`}
        />
      </label>
      <button
        disabled={state === "busy"}
        className={`rounded-full px-6 py-3 text-sm font-medium transition-colors disabled:opacity-60 ${
          dark ? "bg-cream text-ink hover:bg-gold" : "bg-ink text-cream hover:bg-ink/85"
        }`}
      >
        {state === "busy" ? "Joining…" : "Subscribe"}
      </button>
      {state === "error" && (
        <p role="alert" className={`text-sm sm:hidden ${dark ? "text-gold" : "text-ember"}`}>Something went wrong. Try again.</p>
      )}
    </form>
  );
}
