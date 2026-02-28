"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { GRINDS, INTERVALS, money, subscriptionPrice, type Grind, type Product } from "@/lib/api";
import AddToCart, { QuantityInput } from "./AddToCart";
import { CheckIcon, RepeatIcon } from "./Icons";

/** One-time purchase vs. "Subscribe & save" for coffee. Non-coffee products just get Add to cart. */
export default function PurchaseOptions({ product }: { product: Product }) {
  const params = useSearchParams();
  const router = useRouter();
  const canSubscribe = product.roast_level !== null && product.stock > 0;
  const [mode, setMode] = useState<"once" | "subscribe">(canSubscribe && params.get("subscribe") === "1" ? "subscribe" : "once");
  const [every, setEvery] = useState<number>(2);
  const [grind, setGrind] = useState<Grind>("whole_bean");
  const [qty, setQty] = useState(1);

  if (!canSubscribe) return <AddToCart product={product} />;

  const subPrice = subscriptionPrice(product.price);
  const option = (value: "once" | "subscribe", title: React.ReactNode, price: React.ReactNode, note?: React.ReactNode) => {
    const checked = mode === value;
    return (
      <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${checked ? "border-ink bg-paper" : "border-line hover:border-muted"}`}>
        <input type="radio" name="purchase" checked={checked} onChange={() => setMode(value)} className="mt-1 size-4 accent-ink" />
        <span className="flex-1">
          <span className="flex items-center justify-between gap-3 font-medium">{title}<span className="tabular-nums">{price}</span></span>
          {note && <span className="mt-1 block text-sm text-muted">{note}</span>}
        </span>
      </label>
    );
  };

  return (
    <div className="space-y-4">
      <fieldset className="space-y-3">
        <legend className="sr-only">Purchase type</legend>
        {option("once", "One-time purchase", money(product.price))}
        {option(
          "subscribe",
          <span className="flex items-center gap-2">
            <RepeatIcon size={16} className="text-ember" /> Subscribe &amp; save 10%
          </span>,
          <span>
            <span className="mr-2 text-sm font-normal text-muted line-through">{money(product.price)}</span>
            {money(subPrice)}
          </span>,
          "Free shipping on every delivery. Skip, pause or cancel any time.",
        )}
      </fieldset>

      {mode === "once" ? (
        <AddToCart product={product} />
      ) : (
        <div className="space-y-5 rounded-2xl bg-surface p-5">
          <fieldset>
            <legend className="text-sm font-medium">Delivery</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {INTERVALS.map((w) => (
                <button
                  key={w}
                  type="button"
                  aria-pressed={every === w}
                  onClick={() => setEvery(w)}
                  className={`min-h-11 rounded-full border px-3 text-sm transition-colors ${every === w ? "border-ink bg-ink text-cream" : "border-line bg-paper hover:border-ink"}`}
                >
                  {w === 1 ? "Weekly" : `${w} weeks`}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="block">
            <span className="text-sm font-medium">Grind</span>
            <select value={grind} onChange={(e) => setGrind(e.target.value as Grind)} className="mt-2 h-11 w-full rounded-full border border-line bg-paper px-4 text-sm">
              {GRINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <span className="sr-only">Bags per delivery</span>
              <QuantityInput value={qty} max={Math.min(5, product.stock)} onChange={setQty} />
            </div>
            <button
              type="button"
              onClick={() => router.push(`/subscribe?product=${product.slug}&qty=${qty}&every=${every}&grind=${grind}`)}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ink px-6 font-medium text-cream transition-colors hover:bg-ink/85 active:scale-[0.98]"
            >
              Subscribe · {money(subPrice * qty)} / {every === 1 ? "week" : `${every} wks`}
            </button>
          </div>
          <ul className="grid gap-1.5 text-sm text-muted">
            {["Roasted to order for every delivery", "You save " + money((Number(product.price) - subPrice) * qty) + " per delivery", "Change coffee or cadence whenever you like"].map((t) => (
              <li key={t} className="flex items-center gap-2"><CheckIcon size={14} className="text-ember" /> {t}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
