"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { QuantityInput } from "@/components/AddToCart";
import ProductImage from "@/components/ProductImage";
import Skeleton from "@/components/Skeleton";
import { FREE_SHIPPING_THRESHOLD, money } from "@/lib/api";
import { useCart } from "@/lib/cart";

function CartView() {
  const { lines, subtotal, shipping, total, setQuantity, remove, ready } = useCart();
  const cancelled = useSearchParams().get("cancelled");

  if (!ready) return <Skeleton lines={2} label="Loading cart" />;

  if (lines.length === 0) {
    return (
      <div className="py-24 text-center">
        <h1 className="font-display text-5xl font-light tracking-tight">Your cart is <span className="italic">empty</span></h1>
        <p className="mt-3 text-muted">Fresh roasts are waiting.</p>
        <Link href="/shop" className="mt-8 inline-block rounded-full bg-ink px-6 py-3 font-medium text-cream">Start shopping</Link>
      </div>
    );
  }

  const toFree = FREE_SHIPPING_THRESHOLD - subtotal;

  return (
    <>
      <h1 className="font-display text-5xl font-light tracking-tight">Your <span className="italic">cart</span></h1>
      {cancelled && <p className="mt-4 rounded-xl bg-surface p-4 text-sm">Payment was cancelled. Your cart is still here.</p>}
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_340px]">
        <ul className="min-w-0 divide-y divide-line border-y border-line">
          {lines.map(({ product, quantity }) => (
            <li key={product.id} className="flex gap-4 py-5">
              <Link href={`/products/${product.slug}`} className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-sm bg-surface sm:w-28">
                <ProductImage product={product} sizes="112px" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <Link href={`/products/${product.slug}`} className="font-display text-lg hover:underline">{product.name}</Link>
                  <p className="text-sm text-muted">{money(product.price)} each</p>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <QuantityInput value={quantity} max={Math.min(product.stock, 20)} onChange={(n) => setQuantity(product.id, n)} />
                  <p className="font-medium tabular-nums sm:w-20 sm:text-right">{money(Number(product.price) * quantity)}</p>
                  <button onClick={() => remove(product.id)} className="-mx-2 rounded-lg px-2 py-2 text-sm text-muted transition-colors hover:text-ember" aria-label={`Remove ${product.name}`}>Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="h-fit rounded-sm bg-paper p-8 lg:sticky lg:top-24">
          <h2 className="font-display text-xl">Summary</h2>
          {toFree > 0 && (
            <p className="mt-3 text-sm text-muted">Add {money(toFree)} more for free shipping.</p>
          )}
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd className="tabular-nums">{shipping ? money(shipping) : "Free"}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-medium"><dt>Total</dt><dd className="tabular-nums">{money(total)}</dd></div>
          </dl>
          <Link href="/checkout" className="mt-6 block rounded-full bg-ink py-3 text-center font-medium text-cream hover:bg-ink/85">Checkout</Link>
          <Link href="/shop" className="mt-3 block text-center text-sm text-muted hover:text-ink">Continue shopping</Link>
        </aside>
      </div>
    </>
  );
}

export default function CartPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Suspense><CartView /></Suspense>
    </div>
  );
}
