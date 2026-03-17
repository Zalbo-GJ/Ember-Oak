"use client";

import Link from "next/link";
import { HeartIcon } from "@/components/Icons";
import ProductCard from "@/components/ProductCard";
import RecentlyViewed from "@/components/RecentlyViewed";
import Skeleton from "@/components/Skeleton";
import { money } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";

export default function WishlistPage() {
  const { user } = useAuth();
  const { items, ready } = useWishlist();
  const cart = useCart();
  const available = items.filter((p) => p.stock > 0);
  const value = available.reduce((sum, p) => sum + Number(p.price), 0);

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-14 sm:px-6 lg:px-10">
        <p className="eyebrow text-muted">Saved for later</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
          <h1 className="font-display text-5xl font-light tracking-tight sm:text-6xl">
            Your <span className="italic">wishlist</span>
          </h1>
          {ready && available.length > 1 && (
            <button
              type="button"
              onClick={() => available.forEach((p) => cart.add(p, 1))}
              className="inline-flex min-h-12 items-center rounded-full bg-ink px-7 text-sm font-medium text-cream transition-colors hover:bg-ink/85"
            >
              Add all {available.length} to cart · {money(value)}
            </button>
          )}
        </div>
        {!user && ready && items.length > 0 && (
          <p className="mt-6 rounded-2xl bg-surface px-5 py-4 text-sm text-muted">
            Saved on this device only.{" "}
            <Link href="/login?next=/wishlist" className="font-medium text-ink underline underline-offset-4">Sign in</Link> to keep your wishlist on every device.
          </p>
        )}
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-10">
        {!ready ? (
          <Skeleton lines={3} label="Loading wishlist" />
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-line px-6 py-20 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-surface text-ember"><HeartIcon size={26} /></span>
            <p className="mt-6 font-display text-3xl font-light">Nothing saved <span className="italic">yet.</span></p>
            <p className="mt-3 max-w-sm text-muted">Tap the heart on any coffee or brew gear to keep it here for later.</p>
            <Link href="/shop" className="mt-8 inline-flex min-h-12 items-center rounded-full bg-ink px-7 text-sm font-medium text-cream">Explore the shop</Link>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-muted" aria-live="polite">{items.length} saved item{items.length === 1 ? "" : "s"}</p>
            <h2 className="sr-only">Saved products</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
              {items.map((p, i) => (
                <li key={p.id}><ProductCard product={p} priority={i < 4} /></li>
              ))}
            </ul>
          </>
        )}
      </div>
      <RecentlyViewed title="You recently looked at" />
    </>
  );
}
