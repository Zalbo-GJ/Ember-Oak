"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/lib/api";
import { clearRecent, pushRecent, readRecent, RECENT_EVENT } from "@/lib/recent";
import ProductCard from "./ProductCard";

/** Records a product view. Render on the product page. */
export function TrackView({ product }: { product: Product }) {
  useEffect(() => {
    pushRecent(product);
  }, [product]);
  return null;
}

/** Strip of recently viewed products, excluding `exclude`. Renders nothing until there is something to show. */
export default function RecentlyViewed({
  exclude,
  title = "Recently viewed",
  className = "mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10",
}: { exclude?: number; title?: string; className?: string }) {
  const [items, setItems] = useState<Product[]>([]);

  useEffect(() => {
    const load = () => setItems(readRecent().filter((p) => p.id !== exclude));
    load();
    window.addEventListener(RECENT_EVENT, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(RECENT_EVENT, load);
      window.removeEventListener("storage", load);
    };
  }, [exclude]);

  if (items.length === 0) return null;
  return (
    <section aria-labelledby="recent-heading" className={className}>
      <div className="flex items-end justify-between gap-4">
        <h2 id="recent-heading" className="font-display text-4xl font-light">{title}</h2>
        <button type="button" onClick={clearRecent} className="min-h-11 text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
          Clear history
        </button>
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
        {items.slice(0, 4).map((p) => (
          <li key={p.id}><ProductCard product={p} /></li>
        ))}
      </ul>
    </section>
  );
}
