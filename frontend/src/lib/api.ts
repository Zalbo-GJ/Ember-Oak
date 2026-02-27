export const API_URL =
  (typeof window === "undefined" ? process.env.API_URL : undefined) ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8000/api";

export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
  product_count: number;
};

export type Review = {
  id: number;
  username: string;
  rating: number;
  comment: string;
  created_at: string;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: string;
  stock: number;
  image: string;
  origin: string;
  tasting_notes: string;
  roast_level: number | null;
  process: string;
  altitude: string;
  producer: string;
  weight: string;
  is_featured: boolean;
  category: Category;
  average_rating: number | null;
  review_count: number;
  reviews?: Review[];
};

export type Paginated<T> = { count: number; next: string | null; previous: string | null; results: T[] };

export type OrderItem = {
  id: number;
  product: number | null;
  product_slug: string | null;
  product_name: string;
  unit_price: string;
  quantity: number;
  line_total: string;
};

export type Order = {
  id: number;
  status: "pending" | "paid" | "shipped" | "cancelled";
  status_display: string;
  full_name: string;
  address: string;
  city: string;
  postal_code: string;
  country: string;
  subtotal: string;
  shipping: string;
  total: string;
  items: OrderItem[];
  created_at: string;
  subscription: number | null;
};

export type User = {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
  date_joined: string;
};

export type SubscriptionStatus = "active" | "paused" | "cancelled" | "pending";

export type Subscription = {
  id: number;
  product: Pick<Product, "id" | "name" | "slug" | "image" | "price" | "origin" | "tasting_notes" | "roast_level" | "stock">;
  quantity: number;
  interval_weeks: number;
  grind: Grind;
  grind_display: string;
  status: SubscriptionStatus;
  status_display: string;
  next_delivery: string | null;
  unit_price: string;
  price_per_delivery: string;
  savings_per_delivery: string;
  deliveries: number;
  full_name: string;
  address: string;
  city: string;
  postal_code: string;
  country: string;
  created_at: string;
};

export type Grind = "whole_bean" | "espresso" | "filter" | "french_press";
export const GRINDS: [Grind, string][] = [
  ["whole_bean", "Whole bean"],
  ["filter", "Filter / pour-over"],
  ["espresso", "Espresso"],
  ["french_press", "French press"],
];
export const INTERVALS = [1, 2, 4] as const;
export const SUBSCRIPTION_DISCOUNT = 0.1;
export const everyLabel = (weeks: number) => (weeks === 1 ? "Every week" : `Every ${weeks} weeks`);
export const subscriptionPrice = (price: string | number) => Math.round(Number(price) * (1 - SUBSCRIPTION_DISCOUNT) * 100) / 100;

export type Address = {
  id: number;
  label: string;
  full_name: string;
  address: string;
  city: string;
  postal_code: string;
  country: string;
  is_default: boolean;
};

export class ApiError extends Error {
  constructor(public status: number, public data: unknown) {
    super(formatError(data) || `Request failed (${status})`);
  }
}

/** Flatten DRF error payloads into one readable message. */
export function formatError(data: unknown): string {
  if (!data) return "";
  if (typeof data === "string") return data;
  if (Array.isArray(data)) return data.map(formatError).join(" ");
  if (typeof data === "object") {
    return Object.entries(data as Record<string, unknown>)
      .map(([key, value]) => {
        const msg = formatError(value);
        return ["detail", "non_field_errors", "items"].includes(key) ? msg : `${key.replaceAll("_", " ")}: ${msg}`;
      })
      .join(" ");
  }
  return String(data);
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    ...init,
    headers: { "Content-Type": "application/json", ...init.headers },
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}

export const money = (value: string | number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value));

export const FREE_SHIPPING_THRESHOLD = 50;
export const FLAT_SHIPPING = 6;

export type FacetOption = { value: string; label: string; count: number };
export type Facets = {
  categories: FacetOption[];
  origins: FacetOption[];
  processes: FacetOption[];
  roasts: FacetOption[];
  price: { min: number; max: number };
  in_stock: number;
};
