import type { Product } from "./api";

/** Recently viewed products, kept per browser (newest first, max 8). */
const KEY = "eo-recent";
const MAX = 8;
const EVENT = "eo-recent-change";

export function readRecent(): Product[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function pushRecent(product: Product) {
  try {
    // Drop reviews and the long description: the cards don't need them.
    const slim: Product & { reviews?: unknown } = { ...product, description: "" };
    delete slim.reviews;
    const next = [slim as Product, ...readRecent().filter((p) => p.id !== product.id)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
  } catch {}
}

export function clearRecent() {
  try {
    localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(EVENT));
  } catch {}
}

export const RECENT_EVENT = EVENT;
