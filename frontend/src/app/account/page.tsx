"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import SaveButton, { type SaveState } from "@/components/account/SaveButton";
import Field from "@/components/Field";
import { ArrowRightIcon } from "@/components/Icons";
import type { Address, Order, Paginated, User } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useWishlist } from "@/lib/wishlist";

export default function ProfilePage() {
  const { user, authApi, setUser } = useAuth();
  const wishlist = useWishlist();
  const [state, setState] = useState<SaveState>("idle");
  const [error, setError] = useState("");
  const [orders, setOrders] = useState<number | null>(null);
  const [address, setAddress] = useState<Address | null | undefined>(undefined);

  useEffect(() => {
    authApi<Paginated<Order> | Order[]>("/orders/")
      .then((r) => setOrders(Array.isArray(r) ? r.length : r.count))
      .catch(() => setOrders(null));
    authApi<Address[]>("/auth/addresses/")
      .then((list) => setAddress(list.find((a) => a.is_default) ?? null))
      .catch(() => setAddress(null));
  }, [authApi]);

  if (!user) return null;

  const stats = [
    { label: "Orders", value: orders ?? "–", href: "/orders" },
    { label: "Saved items", value: wishlist.ready ? wishlist.count : "–", href: "/wishlist" },
  ];

  return (
    <div className="space-y-12">
      <section aria-labelledby="overview" className="grid gap-4 sm:grid-cols-3">
        <h2 id="overview" className="sr-only">Overview</h2>
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="group rounded-2xl border border-line bg-paper p-6 transition-colors hover:border-ink">
            <p className="text-sm text-muted">{s.label}</p>
            <p className="mt-3 flex items-end justify-between font-display text-4xl font-light tabular-nums">
              {s.value} <ArrowRightIcon className="mb-2 transition-transform group-hover:translate-x-1" />
            </p>
          </Link>
        ))}
        <Link href="/account/addresses" className="group rounded-2xl border border-line bg-paper p-6 transition-colors hover:border-ink">
          <p className="text-sm text-muted">Default address</p>
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed">
            {address === undefined ? "…" : address ? `${address.address}, ${address.city}` : "None yet. Add one for faster checkout."}
          </p>
        </Link>
      </section>

      <section aria-labelledby="profile-heading" className="max-w-xl">
        <h2 id="profile-heading" className="font-display text-2xl">Profile</h2>
        <p className="mt-1 text-sm text-muted">Username <span className="font-medium text-ink">{user.username}</span> can&rsquo;t be changed.</p>
        <form
          className="mt-6 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setState("saving");
            setError("");
            try {
              const updated = await authApi<User>("/auth/me/", {
                method: "PATCH",
                body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
              });
              setUser(updated);
              setState("saved");
              setTimeout(() => setState("idle"), 2200);
            } catch (err) {
              setError((err as Error).message);
              setState("idle");
            }
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First name" name="first_name" defaultValue={user.first_name} autoComplete="given-name" />
            <Field label="Last name" name="last_name" defaultValue={user.last_name} autoComplete="family-name" />
          </div>
          <Field label="Email" name="email" type="email" required defaultValue={user.email} autoComplete="email" />
          {error && <p role="alert" className="rounded-xl bg-ember/10 p-3 text-sm text-ember">{error}</p>}
          <SaveButton state={state} />
          <p className="sr-only" aria-live="polite">{state === "saved" ? "Profile saved" : ""}</p>
        </form>
      </section>
    </div>
  );
}
