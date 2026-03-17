"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { CalendarIcon, CheckIcon, RepeatIcon } from "@/components/Icons";
import ProductImage from "@/components/ProductImage";
import Skeleton from "@/components/Skeleton";
import {
  api, everyLabel, GRINDS, INTERVALS, money, subscriptionPrice,
  type Grind, type Paginated, type Product, type Subscription,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";

const fmtDate = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", month: "long", day: "numeric" });

const STATUS_STYLE: Record<string, string> = {
  active: "bg-ink text-cream",
  paused: "bg-gold/40 text-ink",
  cancelled: "bg-surface text-muted",
};

function SubscriptionsList() {
  const { authApi } = useAuth();
  const started = useSearchParams().get("started");
  const [list, setList] = useState<Subscription[] | null>(null);
  const [coffees, setCoffees] = useState<Product[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [announce, setAnnounce] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => authApi<Subscription[]>("/subscriptions/").then(setList), [authApi]);
  useEffect(() => {
    load().catch(() => setList([]));
    api<Paginated<Product>>("/products/?roast=1,2,3,4,5&page_size=48").then((r) => setCoffees(r.results)).catch(() => {});
  }, [load]);

  const replace = (sub: Subscription) => setList((l) => l?.map((s) => (s.id === sub.id ? sub : s)) ?? l);

  async function act(sub: Subscription, action: "skip" | "pause" | "resume" | "cancel") {
    if (action === "cancel" && !window.confirm(`Cancel your ${sub.product.name} subscription? You can start a new one any time.`)) return;
    setBusy(sub.id);
    setError("");
    try {
      const updated = await authApi<Subscription>(`/subscriptions/${sub.id}/${action}/`, { method: "POST" });
      replace(updated);
      setAnnounce({
        skip: `Skipped. Next delivery ${updated.next_delivery ? fmtDate(updated.next_delivery) : ""}`,
        pause: "Subscription paused",
        resume: "Subscription resumed",
        cancel: "Subscription cancelled",
      }[action]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function save(sub: Subscription, e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(sub.id);
    setError("");
    try {
      const updated = await authApi<Subscription>(`/subscriptions/${sub.id}/`, {
        method: "PATCH",
        body: JSON.stringify({
          product_id: Number(f.get("product_id")),
          interval_weeks: Number(f.get("interval_weeks")),
          grind: f.get("grind") as Grind,
          quantity: Number(f.get("quantity")),
        }),
      });
      replace(updated);
      setEditing(null);
      setAnnounce("Subscription updated");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  if (list === null) return <Skeleton lines={4} label="Loading subscriptions" />;

  const active = list.filter((s) => s.status !== "cancelled");
  const past = list.filter((s) => s.status === "cancelled");
  const monthly = active
    .filter((s) => s.status === "active")
    .reduce((sum, s) => sum + (Number(s.price_per_delivery) * 4.345) / s.interval_weeks, 0);

  return (
    <section aria-labelledby="subs-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="subs-heading" className="font-display text-2xl">Subscriptions</h2>
          <p className="mt-1 text-sm text-muted">
            {active.length > 0 ? <>About <span className="font-medium text-ink">{money(monthly)}</span> a month across active plans.</> : "Fresh coffee on your schedule, 10% off every bag."}
          </p>
        </div>
        <Link href="/subscriptions" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-medium transition-colors hover:border-ink">
          <RepeatIcon size={16} /> New subscription
        </Link>
      </div>
      <p className="sr-only" aria-live="polite">{announce}</p>

      {started && list.some((s) => String(s.id) === started && s.status !== "cancelled") && (
        <div role="status" className="mt-6 flex items-start gap-3 rounded-2xl bg-ink p-5 text-cream">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-cream text-ink"><CheckIcon size={16} /></span>
          <div>
            <p className="font-medium">Your subscription is live.</p>
            <p className="mt-0.5 text-sm text-cream/75">Your first bag is roasted and shipped within 48 hours. It&rsquo;s in <Link href="/orders" className="underline">your orders</Link>.</p>
          </div>
        </div>
      )}
      {error && <p role="alert" className="mt-6 rounded-xl bg-ember/10 p-3 text-sm text-ember">{error}</p>}

      {active.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-line px-6 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-surface text-ember"><RepeatIcon size={24} /></span>
          <p className="mt-5 font-display text-2xl font-light">No active subscriptions</p>
          <p className="mt-2 max-w-xs text-sm text-muted">Pick a coffee, choose how often, and we&rsquo;ll roast it fresh for every delivery.</p>
          <Link href="/subscriptions" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-ink px-7 text-sm font-medium text-cream">Browse subscription coffees</Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-5">
          {active.map((s) => (
            <li key={s.id} className={`overflow-hidden rounded-3xl border ${s.status === "paused" ? "border-line bg-cream" : "border-line bg-paper"}`}>
              <div className="grid gap-5 p-5 sm:grid-cols-[112px_1fr] sm:p-6">
                <Link href={`/products/${s.product.slug}`} className={`relative aspect-[4/5] w-24 overflow-hidden rounded-xl bg-surface sm:w-28 ${s.status === "paused" ? "opacity-60" : ""}`}>
                  <ProductImage product={{ ...s.product, category: "coffee" }} sizes="112px" />
                </Link>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-2xl leading-tight">{s.product.name}</h3>
                      <p className="mt-1 text-sm text-muted">{s.quantity} × bag · {s.grind_display} · {everyLabel(s.interval_weeks)}</p>
                    </div>
                    <span className={`eyebrow rounded-full px-3 py-1 text-[0.6rem] ${STATUS_STYLE[s.status]}`}>{s.status_display}</span>
                  </div>
                  <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-muted">Next delivery</dt>
                      <dd className="mt-1 flex items-center gap-2 font-medium">
                        <CalendarIcon size={15} className="text-ember" />
                        {s.status === "paused" ? "Paused" : s.next_delivery ? fmtDate(s.next_delivery) : "–"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Per delivery</dt>
                      <dd className="mt-1 font-medium tabular-nums">{money(s.price_per_delivery)} <span className="font-normal text-ember">(save {money(s.savings_per_delivery)})</span></dd>
                    </div>
                    <div>
                      <dt className="text-muted">Delivered</dt>
                      <dd className="mt-1 font-medium">{s.deliveries} {s.deliveries === 1 ? "delivery" : "deliveries"}</dd>
                    </div>
                  </dl>
                  <p className="mt-4 text-sm text-muted">Ships to {s.full_name}, {s.address}, {s.city}</p>
                </div>
              </div>

              {editing === s.id ? (
                <form onSubmit={(e) => save(s, e)} className="grid gap-4 border-t border-line bg-cream/60 p-5 sm:grid-cols-2 sm:p-6">
                  <label className="block text-sm sm:col-span-2">
                    <span className="text-muted">Coffee</span>
                    <select name="product_id" defaultValue={s.product.id} className="mt-1 h-11 w-full rounded-xl border border-line bg-white/60 px-3">
                      {(coffees.length ? coffees : [s.product as Product]).map((c) => (
                        <option key={c.id} value={c.id} disabled={c.stock === 0 && c.id !== s.product.id}>
                          {c.name} · {money(subscriptionPrice(c.price))}{c.stock === 0 ? " (sold out)" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm">
                    <span className="text-muted">Delivery</span>
                    <select name="interval_weeks" defaultValue={s.interval_weeks} className="mt-1 h-11 w-full rounded-xl border border-line bg-white/60 px-3">
                      {INTERVALS.map((w) => <option key={w} value={w}>{everyLabel(w)}</option>)}
                    </select>
                  </label>
                  <label className="block text-sm">
                    <span className="text-muted">Grind</span>
                    <select name="grind" defaultValue={s.grind} className="mt-1 h-11 w-full rounded-xl border border-line bg-white/60 px-3">
                      {GRINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </label>
                  <label className="block text-sm">
                    <span className="text-muted">Bags per delivery</span>
                    <select name="quantity" defaultValue={s.quantity} className="mt-1 h-11 w-full rounded-xl border border-line bg-white/60 px-3">
                      {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </label>
                  <div className="flex items-end gap-3">
                    <button disabled={busy === s.id} className="min-h-11 rounded-full bg-ink px-6 text-sm font-medium text-cream disabled:opacity-50">
                      {busy === s.id ? "Saving…" : "Save changes"}
                    </button>
                    <button type="button" onClick={() => setEditing(null)} className="min-h-11 px-3 text-sm text-muted hover:text-ink">Cancel</button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap gap-2 border-t border-line px-5 py-4 sm:px-6">
                  <button type="button" onClick={() => setEditing(s.id)} className="min-h-11 rounded-full border border-line px-5 text-sm font-medium transition-colors hover:border-ink">
                    Change plan<span className="sr-only"> for {s.product.name}</span>
                  </button>
                  {s.status === "active" ? (
                    <>
                      <button type="button" disabled={busy === s.id} onClick={() => act(s, "skip")} className="min-h-11 rounded-full border border-line px-5 text-sm transition-colors hover:border-ink disabled:opacity-50">
                        Skip next delivery
                      </button>
                      <button type="button" disabled={busy === s.id} onClick={() => act(s, "pause")} className="min-h-11 rounded-full border border-line px-5 text-sm transition-colors hover:border-ink disabled:opacity-50">
                        Pause
                      </button>
                    </>
                  ) : (
                    <button type="button" disabled={busy === s.id} onClick={() => act(s, "resume")} className="min-h-11 rounded-full bg-ink px-5 text-sm font-medium text-cream disabled:opacity-50">
                      Resume deliveries
                    </button>
                  )}
                  <button type="button" disabled={busy === s.id} onClick={() => act(s, "cancel")} className="ml-auto min-h-11 px-3 text-sm text-muted underline-offset-4 hover:text-ember hover:underline disabled:opacity-50">
                    Cancel subscription<span className="sr-only"> for {s.product.name}</span>
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {past.length > 0 && (
        <details className="mt-10">
          <summary className="min-h-11 cursor-pointer text-sm text-muted">Cancelled ({past.length})</summary>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
            {past.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
                <span><span className="font-medium">{s.product.name}</span> <span className="text-muted">· {everyLabel(s.interval_weeks)} · {s.deliveries} delivered</span></span>
                <Link href={`/products/${s.product.slug}?subscribe=1`} className="font-medium underline-offset-4 hover:underline">Subscribe again</Link>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

export default function AccountSubscriptionsPage() {
  return (
    <Suspense fallback={<Skeleton lines={4} label="Loading subscriptions" />}>
      <SubscriptionsList />
    </Suspense>
  );
}
