"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { FREE_SHIPPING_THRESHOLD, money } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { QuantityInput } from "./AddToCart";
import { CloseIcon, TruckIcon } from "./Icons";
import ProductImage from "./ProductImage";

export default function CartDrawer() {
  const { drawerOpen, closeDrawer, lines, subtotal, count, setQuantity, remove } = useCart();
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<Element | null>(null);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;

  useEffect(() => closeDrawer(), [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!drawerOpen) return;
    returnFocus.current = document.activeElement;
    window.__lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const id = window.setTimeout(() => closeRef.current?.focus(), 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
      if (e.key !== "Tab" || !panelRef.current) return;
      // Keep keyboard focus inside the open drawer.
      const focusable = panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input");
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener("keydown", onKey);
      window.__lenis?.start();
      document.documentElement.style.overflow = "";
      (returnFocus.current as HTMLElement | null)?.focus?.();
    };
  }, [drawerOpen, closeDrawer]);

  return (
    <div className={`fixed inset-0 z-50 ${drawerOpen ? "" : "pointer-events-none"}`} aria-hidden={!drawerOpen}>
      <div
        onClick={closeDrawer}
        className={`absolute inset-0 bg-espresso/50 backdrop-blur-[2px] transition-opacity duration-500 ${drawerOpen ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        inert={!drawerOpen}
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cream shadow-2xl transition-transform duration-500 ease-out-soft ${drawerOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-display text-2xl">
            Your cart <span className="text-base text-muted">({count})</span>
          </h2>
          <button ref={closeRef} onClick={closeDrawer} aria-label="Close cart" className="-mr-2 grid size-11 place-items-center rounded-full transition-colors hover:bg-surface">
            <CloseIcon />
          </button>
        </div>

        {lines.length > 0 && (
          <div className="border-b border-line px-6 py-4">
            <p className="flex items-center gap-2 text-sm">
              <TruckIcon size={18} className="text-ember" />
              {remaining > 0 ? <>You&apos;re <strong className="font-medium">{money(remaining)}</strong> away from free shipping</> : <>You&apos;ve unlocked <strong className="font-medium">free shipping</strong></>}
            </p>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free shipping">
              <div className="h-full rounded-full bg-ember transition-[width] duration-700 ease-out-soft" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <p className="font-display text-3xl font-light">Your cart is <span className="italic">empty</span></p>
            <p className="mt-3 text-muted">Fresh roasts are waiting.</p>
            <Link href="/shop" className="mt-8 rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-cream">Start shopping</Link>
          </div>
        ) : (
          <ul className="flex-1 divide-y divide-line overflow-y-auto overscroll-contain px-6" data-lenis-prevent>
            {lines.map(({ product, quantity }) => (
              <li key={product.id} className="flex gap-4 py-5">
                <Link href={`/products/${product.slug}`} className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-sm bg-surface">
                  <ProductImage product={product} sizes="80px" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-3">
                    <Link href={`/products/${product.slug}`} className="font-display text-lg leading-snug hover:underline">{product.name}</Link>
                    <p className="shrink-0 tabular-nums">{money(Number(product.price) * quantity)}</p>
                  </div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted">{product.origin || product.category.replace("-", " ")}</p>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <QuantityInput value={quantity} max={Math.min(product.stock, 20)} onChange={(n) => setQuantity(product.id, n)} />
                    <button onClick={() => remove(product.id)} className="rounded-lg px-2 py-2 text-sm text-muted underline-offset-4 hover:text-ember hover:underline">Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        {lines.length > 0 && (
          <div className="border-t border-line bg-paper px-6 pb-6 pt-5">
            <div className="flex justify-between text-lg">
              <span>Subtotal</span>
              <span className="font-display tabular-nums">{money(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-muted">Shipping and taxes calculated at checkout.</p>
            <Link href="/checkout" className="mt-5 block rounded-full bg-ink py-4 text-center font-medium text-cream transition-colors hover:bg-ink/85">
              Checkout
            </Link>
            <Link href="/cart" className="mt-3 block text-center text-sm text-muted underline-offset-4 hover:text-ink hover:underline">View full cart</Link>
          </div>
        )}
      </div>
    </div>
  );
}
