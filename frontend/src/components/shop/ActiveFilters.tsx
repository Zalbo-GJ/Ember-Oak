"use client";

import { money, type Facets } from "@/lib/api";
import { CloseIcon } from "../Icons";
import { useFilters } from "./FilterContext";

const ROAST = ["Light", "Light-medium", "Medium", "Medium-dark", "Dark"];

export default function ActiveFilters({ facets }: { facets: Facets }) {
  const { getList, toggle, set, clearAll, params, activeCount } = useFilters();
  if (!activeCount) return null;

  const label = (key: string, v: string) => {
    if (key === "category") return facets.categories.find((c) => c.value === v)?.label ?? v;
    if (key === "roast") return `${ROAST[Number(v) - 1]} roast`;
    return v;
  };
  const chips: { key: string; text: string; remove: () => void }[] = [];
  const q = params.get("q");
  if (q) chips.push({ key: "q", text: `“${q}”`, remove: () => set({ q: null }) });
  for (const key of ["category", "origin", "process", "roast"]) {
    for (const v of getList(key)) chips.push({ key: key + v, text: label(key, v), remove: () => toggle(key, v) });
  }
  const min = params.get("min_price");
  const max = params.get("max_price");
  if (min || max) {
    chips.push({
      key: "price",
      text: `${min ? money(min) : money(facets.price.min)} – ${max ? money(max) : money(facets.price.max)}`,
      remove: () => set({ min_price: null, max_price: null }),
    });
  }
  if (params.get("in_stock")) chips.push({ key: "stock", text: "In stock", remove: () => set({ in_stock: null }) });

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      {chips.map((c) => (
        <button
          key={c.key}
          onClick={c.remove}
          className="group inline-flex min-h-9 animate-[fadeup_0.35s_var(--ease-out-soft)] items-center gap-2 rounded-full bg-ink py-1 pl-4 pr-2 text-sm text-cream transition-colors hover:bg-ember"
          aria-label={`Remove filter ${c.text}`}
        >
          {c.text}
          <span className="grid size-5 place-items-center rounded-full bg-cream/15 transition-colors group-hover:bg-cream/25"><CloseIcon size={12} /></span>
        </button>
      ))}
      <button onClick={clearAll} className="ml-1 min-h-9 px-2 text-sm text-muted underline underline-offset-4 hover:text-ink">
        Clear all
      </button>
    </div>
  );
}
