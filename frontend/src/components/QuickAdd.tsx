"use client";

import { useState } from "react";
import type { Product } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { BagIcon, CheckIcon } from "./Icons";

export default function QuickAdd({ product }: { product: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  if (product.stock === 0) return null;
  return (
    <button
      type="button"
      onClick={() => {
        add(product, 1);
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
      }}
      aria-label={`Add ${product.name} to cart`}
      className="absolute bottom-3 right-3 inline-flex size-11 items-center justify-center gap-2 rounded-full bg-paper/95 text-sm font-medium text-ink shadow-lg backdrop-blur transition duration-300 ease-out-soft hover:bg-ink hover:text-cream md:left-3 md:size-auto md:min-h-11 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100"
    >
      {added ? <CheckIcon size={16} /> : <BagIcon size={16} />}
      <span className="hidden md:inline">{added ? "Added" : "Quick add"}</span>
      <span className="sr-only" aria-live="polite">{added ? "Added to cart" : ""}</span>
    </button>
  );
}
