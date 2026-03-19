"use client";

import { useState } from "react";
import type { Product } from "@/lib/api";
import { useWishlist } from "@/lib/wishlist";
import { HeartIcon } from "./Icons";

/** Heart toggle. `overlay` sits on a product image; `inline` is a labelled button for the product page. */
export default function WishlistButton({ product, variant = "overlay" }: { product: Product; variant?: "overlay" | "inline" }) {
  const { has, toggle, ready } = useWishlist();
  const saved = ready && has(product.id);
  const [burst, setBurst] = useState(0);

  const onClick = () => {
    if (!saved) setBurst((b) => b + 1);
    toggle(product);
  };

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-medium transition-colors hover:border-ink"
      >
        <HeartIcon key={burst} size={18} filled={saved} className={`${saved ? "text-ember" : ""} ${burst ? "animate-[pop_0.45s_ease-out]" : ""}`} />
        {saved ? "Saved" : "Save to wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      className={`absolute bottom-3 left-3 z-10 grid size-11 md:bottom-auto md:left-auto md:right-3 md:top-3 place-items-center rounded-full bg-paper/90 shadow-sm backdrop-blur transition duration-300 ease-out-soft hover:scale-105 hover:bg-paper ${
        saved ? "text-ember" : "text-ink md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
      }`}
    >
      <HeartIcon key={burst} size={19} filled={saved} className={burst ? "animate-[pop_0.45s_ease-out]" : ""} />
    </button>
  );
}
