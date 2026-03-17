"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AddressFields from "@/components/account/AddressFields";
import SaveButton, { type SaveState } from "@/components/account/SaveButton";
import Field from "@/components/Field";
import { PinIcon, PlusIcon } from "@/components/Icons";
import Skeleton from "@/components/Skeleton";
import type { Address } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function AddressesPage() {
  const { user, authApi } = useAuth();
  const [list, setList] = useState<Address[] | null>(null);
  const [editing, setEditing] = useState<Address | "new" | null>(null);
  const [state, setState] = useState<SaveState>("idle");
  const [error, setError] = useState("");
  const [announce, setAnnounce] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const load = useCallback(() => authApi<Address[]>("/auth/addresses/").then(setList), [authApi]);
  useEffect(() => {
    load().catch(() => setList([]));
  }, [load]);

  useEffect(() => {
    if (editing) formRef.current?.querySelector("input")?.focus();
  }, [editing]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = { ...Object.fromEntries(f), is_default: f.get("is_default") === "on" };
    setState("saving");
    setError("");
    try {
      if (editing === "new") await authApi("/auth/addresses/", { method: "POST", body: JSON.stringify(body) });
      else if (editing) await authApi(`/auth/addresses/${editing.id}/`, { method: "PATCH", body: JSON.stringify(body) });
      await load();
      setEditing(null);
      setAnnounce("Address saved");
      document.getElementById("addr-heading")?.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setState("idle");
    }
  }

  async function act(a: Address, kind: "default" | "delete") {
    if (kind === "delete" && !window.confirm(`Delete the address "${a.label || a.address}"?`)) return;
    try {
      if (kind === "delete") await authApi(`/auth/addresses/${a.id}/`, { method: "DELETE" });
      else await authApi(`/auth/addresses/${a.id}/`, { method: "PATCH", body: JSON.stringify({ is_default: true }) });
      await load();
      setAnnounce(kind === "delete" ? "Address deleted" : "Default address updated");
    } catch (err) {
      setAnnounce((err as Error).message);
    }
  }

  return (
    <section aria-labelledby="addr-heading">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="addr-heading" className="font-display text-2xl">Address book</h2>
          <p className="mt-1 text-sm text-muted">Your default address is filled in automatically at checkout.</p>
        </div>
        {!editing && (
          <button type="button" onClick={() => setEditing("new")} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-medium transition-colors hover:border-ink">
            <PlusIcon /> Add address
          </button>
        )}
      </div>
      <p className="sr-only" aria-live="polite">{announce}</p>

      {editing && (
        <form ref={formRef} onSubmit={save} className="mt-8 max-w-xl space-y-4 rounded-2xl border border-line bg-paper p-6">
          <h3 className="font-display text-xl">{editing === "new" ? "New address" : "Edit address"}</h3>
          <Field label="Label (optional)" name="label" placeholder="Home, Work…" defaultValue={editing === "new" ? "" : editing.label} />
          <AddressFields value={editing === "new" ? null : editing} fallbackName={[user?.first_name, user?.last_name].filter(Boolean).join(" ")} />
          {editing !== "new" && editing.is_default ? (
            <>
              <input type="hidden" name="is_default" value="on" />
              <p className="text-sm text-muted">This is your default address. Make another address the default to change it.</p>
            </>
          ) : (
            <label className="flex min-h-11 items-center gap-3 text-sm">
              <input type="checkbox" name="is_default" className="size-5 accent-ink" />
              Use as my default address
            </label>
          )}
          {error && <p role="alert" className="rounded-xl bg-ember/10 p-3 text-sm text-ember">{error}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <SaveButton state={state}>Save address</SaveButton>
            <button type="button" onClick={() => { setEditing(null); setError(""); }} className="min-h-12 rounded-full px-5 text-sm text-muted hover:text-ink">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-8">
        {list === null ? (
          <Skeleton lines={3} label="Loading addresses" />
        ) : list.length === 0 && !editing ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-line px-6 py-16 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-surface text-ember"><PinIcon size={24} /></span>
            <p className="mt-5 font-display text-2xl font-light">No saved addresses</p>
            <p className="mt-2 max-w-xs text-sm text-muted">Save one now, or tick &ldquo;save this address&rdquo; at checkout.</p>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {list.map((a) => (
              <li key={a.id} className={`flex flex-col rounded-2xl border p-6 ${a.is_default ? "border-ink bg-paper" : "border-line"}`}>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{a.label || "Address"}</p>
                  {a.is_default && <span className="eyebrow rounded-full bg-ink px-3 py-1 text-[0.6rem] text-cream">Default</span>}
                </div>
                <address className="mt-3 flex-1 text-sm not-italic leading-relaxed text-muted">
                  {a.full_name}<br />{a.address}<br />{a.postal_code} {a.city}<br />{a.country}
                </address>
                <div className="mt-5 flex flex-wrap gap-x-5 text-sm">
                  <button type="button" onClick={() => setEditing(a)} className="min-h-11 font-medium underline-offset-4 hover:underline">Edit<span className="sr-only"> {a.label || a.address}</span></button>
                  {!a.is_default && (
                    <button type="button" onClick={() => act(a, "default")} className="min-h-11 text-muted underline-offset-4 hover:text-ink hover:underline">Make default<span className="sr-only">: {a.label || a.address}</span></button>
                  )}
                  <button type="button" onClick={() => act(a, "delete")} className="min-h-11 text-muted underline-offset-4 hover:text-ember hover:underline">
                    Delete<span className="sr-only"> {a.label || a.address}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
