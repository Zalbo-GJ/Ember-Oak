"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { FLAT_SHIPPING, FREE_SHIPPING_THRESHOLD, type Product } from "./api";

export type CartProduct = Pick<Product, "id" | "slug" | "name" | "price" | "stock" | "origin"> & {
  image?: string;
  category: string;
};
export type CartLine = { product: CartProduct; quantity: number };

type CartState = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  ready: boolean;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  add: (product: Product, quantity?: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
};

const KEY = "eo-cart";
const CartContext = createContext<CartState | null>(null);

export function toCartProduct(p: Product): CartProduct {
  return { id: p.id, slug: p.slug, name: p.name, price: p.price, stock: p.stock, origin: p.origin, image: p.image, category: p.category.slug };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      setLines(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, ready]);

  const value = useMemo<CartState>(() => {
    const subtotal = lines.reduce((sum, l) => sum + Number(l.product.price) * l.quantity, 0);
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
    const clamp = (qty: number, stock: number) => Math.max(1, Math.min(qty, stock, 20));
    return {
      lines,
      ready,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      count: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal,
      shipping,
      total: subtotal + shipping,
      add: (product, quantity = 1) => {
        setDrawerOpen(true);
        setLines((prev) => {
          const existing = prev.find((l) => l.product.id === product.id);
          if (existing) {
            return prev.map((l) =>
              l.product.id === product.id
                ? { product: toCartProduct(product), quantity: clamp(l.quantity + quantity, product.stock) }
                : l,
            );
          }
          return [...prev, { product: toCartProduct(product), quantity: clamp(quantity, product.stock) }];
        });
      },
      setQuantity: (id, quantity) =>
        setLines((prev) =>
          prev.map((l) => (l.product.id === id ? { ...l, quantity: clamp(quantity, l.product.stock) } : l)),
        ),
      remove: (id) => setLines((prev) => prev.filter((l) => l.product.id !== id)),
      clear: () => setLines([]),
    };
  }, [lines, ready, drawerOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
