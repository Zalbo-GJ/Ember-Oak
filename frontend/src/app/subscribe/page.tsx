"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import AddressFields from "@/components/account/AddressFields";
import { CalendarIcon, RepeatIcon, TruckIcon } from "@/components/Icons";
import ProductImage from "@/components/ProductImage";
import Skeleton from "@/components/Skeleton";
import {
  api, everyLabel, GRINDS, INTERVALS, money, subscriptionPrice,
  type Address, type Grind, type Product, type Subscription,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";

const clampInt = (v: string | null, lo: number, hi: number, d: number) => {
  const n = Number.parseInt(v ?? "", 10);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
};

function SubscribeForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { user, ready, authApi } = useAuth();
  const slug = params.get("product");
  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  const [qty, setQty] = useState(() => clampInt(params.get("qty"), 1, 5, 1));
  const [every, setEvery] = useState(() => {
    const n = clampInt(params.get("every"), 1, 4, 2);
    return (INTERVALS as readonly number[]).includes(n) ? n : 2;
  });
  const [grind, setGrind] = useState<Grind>(() => {
    const g = params.get("grind") as Grind;
    return GRINDS.some(([v]) => v === g) ? g : "whole_bean";
  });
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selected, setSelected] = useState<number | "new">("new");
  const [mode, setMode] = useState<"stripe" | "demo" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const here = useMemo(() => `/subscribe?${params.toString()}`, [params]);

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(here)}`);
  }, [ready, user, router, here]);

  useEffect(() => {
    if (!slug) return setProduct(null);
    api<Product>(`/products/${slug}/`).then(setProduct).catch(() => setProduct(null));
    api<{ payments: "stripe" | "demo" }>("/config/").then((c) => setMode(c.payments)).catch(() => {});
  }, [slug]);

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

  if (!ready || !user || product === undefined) {
    return <Skeleton lines={5} label="Loading your subscription" />;
  }
  if (!product || product.roast_level === null) {
    return (
      <div className="py-16 text-center">
        <p className="font-display text-3xl font-light">Pick a coffee to subscribe to</p>
        <Link href="/subscriptions" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-ink px-7 text-sm font-medium text-cream">See subscription coffees</Link>
      </div>
    );
  }

  const unit = subscriptionPrice(product.price);
  const perDelivery = unit * qty;
  const savings = (Number(product.price) - unit) * qty;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!product) return;
    const data = new FormData(e.currentTarget);
    const saveAddress = data.get("save_address") === "on";
    const address = Object.fromEntries(["full_name", "address", "city", "postal_code", "country"].map((k) => [k, data.get(k)]));
    setBusy(true);
    setError("");
    try {
      if (saveAddress) await authApi("/auth/addresses/", { method: "POST", body: JSON.stringify(address) }).catch(() => {});
      const res = await authApi<{ subscription: Subscription; redirect_url: string }>("/subscriptions/", {
        method: "POST",
        body: JSON.stringify({ ...address, product_id: product.id, quantity: qty, interval_weeks: every, grind }),
      });
      window.location.href = res.redirect_url;
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
      <form onSubmit={submit} className="space-y-8">
        <div>
          <p className="eyebrow text-ember">Subscribe &amp; save 10%</p>
          <h1 className="mt-3 font-display text-5xl font-light tracking-tight">Your <span className="italic">delivery plan</span></h1>
        </div>

        <fieldset>
          <legend className="font-display text-xl">How often?</legend>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {INTERVALS.map((w) => (
              <button key={w} type="button" aria-pressed={every === w} onClick={() => setEvery(w)}
                className={`min-h-12 rounded-2xl border px-3 text-sm transition-colors ${every === w ? "border-ink bg-ink text-cream" : "border-line hover:border-ink"}`}>
                {everyLabel(w)}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="font-display text-xl">Grind</span>
            <select value={grind} onChange={(e) => setGrind(e.target.value as Grind)} className="mt-3 h-12 w-full rounded-2xl border border-line bg-white/60 px-4 text-sm">
              {GRINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="font-display text-xl">Bags per delivery</span>
            <select value={qty} onChange={(e) => setQty(Number(e.target.value))} className="mt-3 h-12 w-full rounded-2xl border border-line bg-white/60 px-4 text-sm">
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} × {product.weight || "bag"}</option>)}
            </select>
          </label>
        </div>

        <section aria-labelledby="ship-heading" className="space-y-4">
          <h2 id="ship-heading" className="font-display text-xl">Ship to</h2>
          {addresses.length > 0 && (
            <fieldset className="space-y-2">
              <legend className="sr-only">Saved addresses</legend>
              {[...addresses, null].map((a) => {
                const id = a ? a.id : "new";
                const checked = selected === id;
                return (
                  <label key={id} className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${checked ? "border-ink bg-paper" : "border-line hover:border-muted"}`}>
                    <input type="radio" name="address_choice" checked={checked} onChange={() => setSelected(id)} className="mt-0.5 size-4 accent-ink" />
                    {a ? (
                      <span><span className="font-medium">{a.label || a.full_name}</span><span className="block text-muted">{a.address}, {a.postal_code} {a.city}</span></span>
                    ) : <span className="font-medium">Use a new address</span>}
                  </label>
                );
              })}
            </fieldset>
          )}
          <AddressFields value={addresses.find((a) => a.id === selected) ?? null} fallbackName={[user.first_name, user.last_name].filter(Boolean).join(" ")} />
          {selected === "new" && (
            <label className="flex min-h-11 items-center gap-3 text-sm">
              <input type="checkbox" name="save_address" defaultChecked className="size-5 accent-ink" /> Save this address to my account
            </label>
          )}
        </section>

        {error && <p role="alert" className="rounded-xl bg-ember/10 p-3 text-sm text-ember">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-ink py-4 font-medium text-cream transition-colors hover:bg-ink/85 disabled:opacity-50">
          {busy ? "Starting…" : mode === "stripe" ? `Continue to payment · ${money(perDelivery)}` : `Start subscription · ${money(perDelivery)}`}
        </button>
        {mode === "demo" && (
          <p className="text-center text-xs text-muted">Demo mode: no payment is taken and your first bag is &ldquo;shipped&rdquo; straight away. With STRIPE_SECRET_KEY set, this uses Stripe Billing.</p>
        )}
      </form>

      <aside className="h-fit rounded-3xl bg-surface p-6 lg:sticky lg:top-28">
        <div className="flex gap-4">
          <div className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-xl bg-paper">
            <ProductImage product={{ ...product, category: product.category.slug }} sizes="96px" />
          </div>
          <div className="min-w-0">
            <p className="eyebrow text-[0.62rem] text-muted">{product.origin}</p>
            <p className="mt-1 font-display text-xl leading-snug">{product.name}</p>
            <p className="mt-1 text-sm text-muted">{product.tasting_notes}</p>
          </div>
        </div>
        <ul className="mt-6 space-y-3 border-t border-line pt-6 text-sm">
          <li className="flex items-center gap-3"><RepeatIcon size={17} className="text-ember" /> {everyLabel(every)} · {GRINDS.find(([v]) => v === grind)?.[1]}</li>
          <li className="flex items-center gap-3"><CalendarIcon size={17} className="text-ember" /> First bag roasted and shipped within 48 hours</li>
          <li className="flex items-center gap-3"><TruckIcon size={17} className="text-ember" /> Free shipping, always</li>
        </ul>
        <dl className="mt-6 space-y-2 border-t border-line pt-6 text-sm">
          <div className="flex justify-between"><dt>{qty} × {money(unit)}</dt><dd className="tabular-nums">{money(perDelivery)}</dd></div>
          <div className="flex justify-between text-ember"><dt>Subscriber saving</dt><dd className="tabular-nums">−{money(savings)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>Free</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-base font-medium"><dt>Per delivery</dt><dd className="tabular-nums">{money(perDelivery)}</dd></div>
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-muted">Skip, pause, swap coffee or cancel from your account before each roast. No commitment.</p>
      </aside>
    </div>
  );
}

export default function SubscribePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-14 sm:px-6 lg:px-10">
      <Suspense fallback={<Skeleton lines={5} label="Loading" />}><SubscribeForm /></Suspense>
    </div>
  );
}
