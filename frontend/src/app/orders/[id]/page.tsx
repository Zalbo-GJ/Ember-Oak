"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { money, type Order } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import Skeleton from "@/components/Skeleton";
import StatusBadge from "@/components/StatusBadge";

function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const success = useSearchParams().get("success");
  const { user, ready, authApi } = useAuth();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;
    if (!user) return router.replace(`/login?next=/orders/${id}`);
    authApi<Order>(`/orders/${id}/`).then(setOrder).catch(() => setError("Order not found."));
  }, [ready, user, id, authApi, router]);

  if (error) return <p className="text-muted">{error}</p>;
  if (!order) return <Skeleton lines={3} label="Loading order" />;

  return (
    <>
      {success && (
        <div className="mb-8 rounded-2xl bg-ink p-6 text-cream">
          <p className="font-display text-2xl">Thank you, {order.full_name.split(" ")[0]}!</p>
          <p className="mt-1 text-sm text-cream/70">Your order is confirmed. We&apos;ll roast it within 48 hours.</p>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl">Order #{order.id}</h1>
        <StatusBadge order={order} />
      </div>
      <p className="mt-2 text-sm text-muted">Placed {new Date(order.created_at).toLocaleString()}</p>

      <ul className="mt-8 divide-y divide-line border-y border-line">
        {order.items.map((i) => (
          <li key={i.id} className="flex justify-between gap-4 py-4">
            <span>
              {i.product_slug ? <Link href={`/products/${i.product_slug}`} className="hover:underline">{i.product_name}</Link> : i.product_name}
              <span className="text-muted"> × {i.quantity}</span>
            </span>
            <span className="tabular-nums">{money(i.line_total)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div className="text-sm">
          <h2 className="font-medium">Ships to</h2>
          <p className="mt-2 text-muted">
            {order.full_name}<br />{order.address}<br />{order.postal_code} {order.city}<br />{order.country}
          </p>
        </div>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{Number(order.shipping) ? money(order.shipping) : "Free"}</dd></div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-medium"><dt>Total</dt><dd>{money(order.total)}</dd></div>
        </dl>
      </div>
      <Link href="/orders" className="mt-10 inline-block text-sm text-muted hover:text-ink">← All orders</Link>
    </>
  );
}

export default function OrderPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Suspense><OrderDetail /></Suspense>
    </div>
  );
}
