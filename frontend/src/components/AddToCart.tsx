"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { CheckIcon } from "./Icons";

export default function AddToCart({ product }: { product: Product }) {
  const { add, lines } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const inCart = lines.find((l) => l.product.id === product.id)?.quantity ?? 0;
  const max = Math.min(product.stock - inCart, 20);

  if (product.stock === 0) {
    return <p className="rounded-xl bg-surface px-4 py-3 text-sm text-muted">Sold out. We roast again soon.</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <QuantityInput value={qty} max={Math.max(max, 1)} onChange={setQty} />
        <button
          disabled={max < 1}
          onClick={() => {
            add(product, qty);
            setAdded(true);
            setQty(1);
            setTimeout(() => setAdded(false), 2500);
          }}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 font-medium text-cream transition-colors duration-200 hover:bg-ink/85 active:scale-[0.98] disabled:opacity-40"
        >
          {max < 1 ? "All stock is in your cart" : added ? <><CheckIcon /> Added to cart</> : "Add to cart"}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{added ? `${product.name} added to cart` : ""}</p>
      {inCart > 0 && (
        <p className="text-sm text-muted">
          {inCart} in your cart · <Link href="/cart" className="text-ink underline">View cart</Link>
        </p>
      )}
    </div>
  );
}

export function QuantityInput({ value, max, onChange }: { value: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center rounded-full border border-line">
      <button aria-label="Decrease quantity" className="grid size-11 place-items-center rounded-full text-lg transition-colors hover:bg-surface disabled:opacity-30" disabled={value <= 1} onClick={() => onChange(value - 1)}>−</button>
      <span className="w-6 text-center tabular-nums" aria-live="polite">{value}</span>
      <button aria-label="Increase quantity" className="grid size-11 place-items-center rounded-full text-lg transition-colors hover:bg-surface disabled:opacity-30" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
