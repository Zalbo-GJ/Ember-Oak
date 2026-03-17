import type { Order } from "@/lib/api";

const TONES: Record<Order["status"], string> = {
  paid: "bg-green-100 text-green-900",
  shipped: "bg-blue-100 text-blue-900",
  pending: "bg-amber-100 text-amber-900",
  cancelled: "bg-line text-muted",
};

export default function StatusBadge({ order }: { order: Order }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-medium ${TONES[order.status]}`}>{order.status_display}</span>;
}
