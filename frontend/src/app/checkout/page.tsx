"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AddressFields from "@/components/account/AddressFields";
import Skeleton from "@/components/Skeleton";
import { api, money, type Address, type Order } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";

export default function CheckoutPage() {
  const { user, ready: authReady, authApi } = useAuth();
  const cart = useCart();
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [mode, setMode] = useState<"stripe" | "demo" | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selected, setSelected] = useState<number | "new">("new");

  useEffect(() => {
    if (authReady && !user) router.replace("/login?next=/checkout");
  }, [authReady, user, router]);

  useEffect(() => {
    if (!user) return;
    authApi<Address[]>("/auth/addresses/")
      .then((list) => {
        setAddresses(list);
        const preferred = list.find((a) => a.is_default) ?? list[0];
        if (preferred) setSelected(preferred.id);
      })
      .catch(() => {});
  }, [user, authApi]);

  useEffect(() => {
    api<{ payments: "stripe" | "demo" }>("/config/").then((c) => setMode(c.payments)).catch(() => {});
  }, []);

  if (!authReady || !user || !cart.ready) return <div className="mx-auto max-w-5xl px-4 py-12"><Skeleton lines={4} label="Loading checkout" /></div>;

  if (cart.lines.length === 0 && !submitting) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-muted">Your cart is empty.</p>
        <Link href="/shop" className="mt-4 inline-block underline">Back to shop</Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const data = new FormData(e.currentTarget);
    const saveAddress = data.get("save_address") === "on";
    data.delete("save_address");
    data.delete("address_choice");
    const form = Object.fromEntries(data);
    try {
      if (saveAddress) {
        // Best effort: a failure to save the address must never block the order.
        await authApi("/auth/addresses/", { method: "POST", body: JSON.stringify(form) }).catch(() => {});
      }
      const res = await authApi<{ order: Order; redirect_url: string }>("/orders/checkout/", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          items: cart.lines.map((l) => ({ product_id: l.product.id, quantity: l.quantity })),
        }),
      });
      cart.clear();
      window.location.href = res.redirect_url;
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 lg:grid-cols-[1fr_340px]">
      <form onSubmit={submit} className="space-y-4">
        <h1 className="font-display text-4xl">Checkout</h1>
        <p className="text-sm text-muted">Signed in as {user.email || user.username}</p>
        <h2 className="pt-4 font-display text-xl">Shipping address</h2>
        {addresses.length > 0 && (
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm text-muted">Ship to a saved address</legend>
            {[...addresses, null].map((a) => {
              const id = a ? a.id : "new";
              const checked = selected === id;
              return (
                <label key={id} className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${checked ? "border-ink bg-paper" : "border-line hover:border-muted"}`}>
                  <input type="radio" name="address_choice" checked={checked} onChange={() => setSelected(id)} className="mt-0.5 size-4 accent-ink" />
                  {a ? (
                    <span>
                      <span className="font-medium">{a.label || a.full_name}</span>
                      {a.is_default && <span className="ml-2 text-xs text-muted">Default</span>}
                      <span className="block text-muted">{a.address}, {a.postal_code} {a.city}, {a.country}</span>
                    </span>
                  ) : (
                    <span className="font-medium">Use a new address</span>
                  )}
                </label>
              );
            })}
          </fieldset>
        )}
        <AddressFields value={addresses.find((a) => a.id === selected) ?? null} fallbackName={[user.first_name, user.last_name].filter(Boolean).join(" ")} />
        {selected === "new" && (
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" name="save_address" defaultChecked className="size-5 accent-ink" />
            Save this address to my account
          </label>
        )}
        {error && <p role="alert" className="rounded-xl bg-ember/10 p-3 text-sm text-ember">{error}</p>}
        <button disabled={submitting} className="w-full rounded-full bg-ink py-3 font-medium text-cream hover:bg-ink/85 disabled:opacity-50">
          {submitting ? "Placing order…" : mode === "stripe" ? `Pay ${money(cart.total)} with Stripe` : `Place order · ${money(cart.total)}`}
        </button>
        {mode === "demo" && (
          <p className="text-center text-xs text-muted">Demo mode: no payment is taken. Set STRIPE_SECRET_KEY on the API to enable Stripe test checkout.</p>
        )}
      </form>
      <aside className="h-fit rounded-2xl bg-surface p-6 text-sm">
        <h2 className="font-display text-xl">Order</h2>
        <ul className="mt-4 space-y-3">
          {cart.lines.map((l) => (
            <li key={l.product.id} className="flex justify-between gap-3">
              <span>{l.product.name} × {l.quantity}</span>
              <span className="tabular-nums">{money(Number(l.product.price) * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-line pt-4">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(cart.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{cart.shipping ? money(cart.shipping) : "Free"}</dd></div>
          <div className="flex justify-between text-base font-medium"><dt>Total</dt><dd>{money(cart.total)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
