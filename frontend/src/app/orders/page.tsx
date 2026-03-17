"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { money, type Order } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import Skeleton from "@/components/Skeleton";
import StatusBadge from "@/components/StatusBadge";

export default function OrdersPage() {
  const { user, ready, authApi } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!user) return router.replace("/login?next=/orders");
    authApi<Order[]>("/orders/").then(setOrders).catch(() => setOrders([]));
  }, [ready, user, authApi, router]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl">My orders</h1>
      {orders === null ? (
        <div className="mt-8"><Skeleton lines={3} label="Loading orders" /></div>
      ) : orders.length === 0 ? (
        <p className="mt-8 text-muted">No orders yet. <Link href="/shop" className="text-ink underline">Go shopping</Link></p>
      ) : (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/orders/${o.id}`} className="flex items-center justify-between gap-4 py-5 hover:bg-surface/60">
                <div>
                  <p className="flex items-center gap-2 font-medium">
                    Order #{o.id}
                    {o.subscription && <span className="eyebrow rounded-full bg-surface px-2.5 py-1 text-[0.58rem] text-ember">Subscription</span>}
                  </p>
                  <p className="text-sm text-muted">
                    {new Date(o.created_at).toLocaleDateString()} · {o.items.reduce((n, i) => n + i.quantity, 0)} items
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <StatusBadge order={o} />
                  <span className="w-20 text-right font-medium tabular-nums">{money(o.total)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
