"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Product } from "./api";
import { useAuth } from "./auth";

/**
 * Wishlist that works signed out (localStorage) and syncs to the account when signed in.
 * On sign-in, anything saved as a guest is merged into the account in one request.
 */
type WishlistState = {
  items: Product[];
  ready: boolean;
  count: number;
  has: (id: number) => boolean;
  toggle: (product: Product) => Promise<void>;
  remove: (id: number) => Promise<void>;
  announcement: string;
};

const KEY = "eo-wishlist";
const WishlistContext = createContext<WishlistState | null>(null);

function readLocal(): Product[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function writeLocal(items: Product[]) {
  try {
    if (items.length) localStorage.setItem(KEY, JSON.stringify(items));
    else localStorage.removeItem(KEY);
  } catch {}
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user, ready: authReady, authApi } = useAuth();
  const [items, setItems] = useState<Product[]>([]);
  const [ready, setReady] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const itemsRef = useRef(items);
  itemsRef.current = items;

  // Load from the right source whenever the signed-in user changes.
  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    setReady(false);
    if (!user) {
      setItems(readLocal());
      setReady(true);
      return;
    }
    const guest = readLocal();
    const request = guest.length
      ? authApi<Product[]>("/wishlist/", { method: "POST", body: JSON.stringify({ product_ids: guest.map((p) => p.id) }) })
      : authApi<Product[]>("/wishlist/");
    request
      .then((list) => {
        if (cancelled) return;
        writeLocal([]);
        setItems(list);
      })
      .catch(() => !cancelled && setItems([]))
      .finally(() => !cancelled && setReady(true));
    return () => {
      cancelled = true;
    };
  }, [user, authReady, authApi]);

  const has = useCallback((id: number) => items.some((p) => p.id === id), [items]);

  const commit = useCallback(
    (next: Product[]) => {
      setItems(next);
      if (!user) writeLocal(next);
    },
    [user],
  );

  const remove = useCallback(
    async (id: number) => {
      const prev = itemsRef.current;
      const product = prev.find((p) => p.id === id);
      commit(prev.filter((p) => p.id !== id));
      setAnnouncement(product ? `Removed ${product.name} from your wishlist` : "Removed from wishlist");
      if (!user) return;
      try {
        await authApi(`/wishlist/${id}/`, { method: "DELETE" });
      } catch {
        commit(prev); // roll back the optimistic update
        setAnnouncement("Couldn't update your wishlist. Please try again.");
      }
    },
    [authApi, commit, user],
  );

  const toggle = useCallback(
    async (product: Product) => {
      if (itemsRef.current.some((p) => p.id === product.id)) return remove(product.id);
      const prev = itemsRef.current;
      commit([product, ...prev]);
      setAnnouncement(`Saved ${product.name} to your wishlist`);
      if (!user) return;
      try {
        await authApi("/wishlist/", { method: "POST", body: JSON.stringify({ product_id: product.id }) });
      } catch {
        commit(prev);
        setAnnouncement("Couldn't update your wishlist. Please try again.");
      }
    },
    [authApi, commit, remove, user],
  );

  const value = useMemo(
    () => ({ items, ready, count: items.length, has, toggle, remove, announcement }),
    [items, ready, has, toggle, remove, announcement],
  );
  return (
    <WishlistContext.Provider value={value}>
      {children}
      <p className="sr-only" aria-live="polite">{announcement}</p>
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}
