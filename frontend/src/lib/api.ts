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
