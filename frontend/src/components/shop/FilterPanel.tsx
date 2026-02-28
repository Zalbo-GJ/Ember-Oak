"use client";

import { useId } from "react";
import type { Facets, FacetOption } from "@/lib/api";
import { CheckIcon, PlusIcon } from "../Icons";
import { useFilters } from "./FilterContext";
import PriceRange from "./PriceRange";

const ROAST_LABELS: Record<string, string> = { "1": "Light", "2": "Light-med", "3": "Medium", "4": "Med-dark", "5": "Dark" };

function Section({ title, count, children, open = true }: { title: string; count?: number; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="group border-b border-line py-1" open={open}>
      <summary className="flex min-h-14 list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden">
        <span>
          {title}
          {!!count && <span className="ml-2 rounded-full bg-ink px-2 py-0.5 text-[0.65rem] text-cream">{count}</span>}
        </span>
        <PlusIcon className="text-muted transition-transform duration-300 group-open:rotate-45" />
      </summary>
      <div className="pb-6">{children}</div>
    </details>
  );
}

function CheckList({ name, options }: { name: string; options: FacetOption[] }) {
  const { getList, toggle } = useFilters();
  const selected = getList(name);
  return (
    <ul className="space-y-1">
      {options.map((o) => {
        const on = selected.includes(o.value);
        const disabled = o.count === 0 && !on;
        return (
          <li key={o.value}>
            <label className={`group/opt flex min-h-10 items-center gap-3 rounded-lg px-2 text-sm transition-colors ${disabled ? "opacity-40" : "cursor-pointer hover:bg-surface"}`}>
              <input type="checkbox" className="peer sr-only" aria-label={`${o.label}, ${o.count} products`} checked={on} disabled={disabled} onChange={() => toggle(name, o.value)} />
              <span className={`grid size-5 shrink-0 place-items-center rounded-[5px] border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ember ${on ? "border-ink bg-ink text-cream" : "border-line bg-paper group-hover/opt:border-ink"}`}>
                {on && <CheckIcon size={13} />}
              </span>
              <span className="flex-1" aria-hidden>{o.label}</span>
              <span className="tabular-nums text-xs text-muted" aria-hidden>{o.count}</span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

export default function FilterPanel({ facets }: { facets: Facets }) {
  const { getList, toggle, set, params } = useFilters();
  const roasts = getList("roast");
  const inStock = params.get("in_stock") === "1";
  const instockId = useId();
  const priceActive = Boolean(params.get("min_price") || params.get("max_price"));

  return (
    <div>
      <Section title="Category" count={getList("category").length}>
        <CheckList name="category" options={facets.categories} />
      </Section>

      <Section title="Price" count={priceActive ? 1 : 0}>
        <PriceRange
          bounds={facets.price}
          value={[params.get("min_price") ? Number(params.get("min_price")) : null, params.get("max_price") ? Number(params.get("max_price")) : null]}
          onCommit={(min, max) => set({ min_price: min === null ? null : String(min), max_price: max === null ? null : String(max) })}
        />
      </Section>

      {facets.roasts.length > 0 && (
        <Section title="Roast level" count={roasts.length}>
          <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Roast level">
            {["1", "2", "3", "4", "5"].map((lvl) => {
              const opt = facets.roasts.find((r) => r.value === lvl);
              const on = roasts.includes(lvl);
              const disabled = !opt && !on;
              return (
                <button
                  key={lvl}
                  type="button"
                  aria-pressed={on}
                  disabled={disabled}
                  onClick={() => toggle("roast", lvl)}
                  title={ROAST_LABELS[lvl]}
                  className={`flex flex-col items-center gap-2 rounded-lg border px-1 py-3 text-[0.65rem] transition-colors disabled:opacity-30 ${on ? "border-ink bg-ink text-cream" : "border-line bg-paper hover:border-ink"}`}
                >
                  <span className="flex gap-0.5" aria-hidden>
                    {[1, 2, 3, 4, 5].map((d) => (
                      <span key={d} className={`size-1.5 rounded-full ${d <= Number(lvl) ? (on ? "bg-gold" : "bg-ember") : on ? "bg-cream/30" : "bg-line"}`} />
                    ))}
                  </span>
                  <span className="leading-tight">{ROAST_LABELS[lvl]}</span>
                  <span className="sr-only">{opt?.count ?? 0} products</span>
                </button>
              );
            })}
          </div>
        </Section>
      )}

      {facets.origins.length > 0 && (
        <Section title="Origin" count={getList("origin").length}>
          <CheckList name="origin" options={facets.origins} />
        </Section>
      )}

      {facets.processes.length > 0 && (
        <Section title="Process" count={getList("process").length} open={false}>
          <CheckList name="process" options={facets.processes} />
        </Section>
      )}

      <div className="flex min-h-16 items-center justify-between border-b border-line">
        <span id={instockId} className="text-sm font-medium">
          In stock only <span className="ml-1 text-xs font-normal text-muted">({facets.in_stock})</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={inStock}
          aria-labelledby={instockId}
          onClick={() => set({ in_stock: inStock ? null : "1" })}
          className={`relative h-7 w-12 rounded-full transition-colors duration-300 ${inStock ? "bg-ink" : "bg-line"}`}
        >
          <span className={`absolute left-0 top-1 size-5 rounded-full bg-paper shadow transition-transform duration-300 ease-out-soft ${inStock ? "translate-x-6" : "translate-x-1"}`} />
        </button>
      </div>
    </div>
  );
}
