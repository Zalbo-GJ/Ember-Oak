"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useTransition } from "react";

/** URL-driven filter state. Every change replaces the query string and refetches on the server. */
type FilterState = {
  params: URLSearchParams;
  isPending: boolean;
  getList: (key: string) => string[];
  toggle: (key: string, value: string) => void;
  set: (patch: Record<string, string | null>) => void;
  clearAll: () => void;
  activeCount: number;
};

export const FILTER_KEYS = ["category", "origin", "process", "roast", "min_price", "max_price", "in_stock"] as const;

const Ctx = createContext<FilterState | null>(null);

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const push = useCallback(
    (next: URLSearchParams) => {
      next.delete("page");
      const qs = next.toString();
      startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
    },
    [router, pathname],
  );

  const value = useMemo<FilterState>(() => {
    const params = new URLSearchParams(searchParams.toString());
    const getList = (key: string) => (params.get(key) ?? "").split(",").filter(Boolean);
    return {
      params,
      isPending,
      getList,
      toggle: (key, v) => {
        const list = getList(key);
        const next = list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
        const p = new URLSearchParams(params);
        if (next.length) p.set(key, next.join(","));
        else p.delete(key);
        push(p);
      },
      set: (patch) => {
        const p = new URLSearchParams(params);
        for (const [k, v] of Object.entries(patch)) {
          if (v === null || v === "") p.delete(k);
          else p.set(k, v);
        }
        push(p);
      },
      clearAll: () => {
        const p = new URLSearchParams();
        const sort = params.get("sort");
        if (sort) p.set("sort", sort);
        push(p);
      },
      activeCount: FILTER_KEYS.reduce((n, k) => {
        if (k === "min_price" || k === "max_price") return n;
        return n + getList(k).length;
      }, 0) + (params.get("min_price") || params.get("max_price") ? 1 : 0) + (params.get("q") ? 1 : 0),
    };
  }, [searchParams, isPending, push]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFilters() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useFilters must be used inside FilterProvider");
  return ctx;
}

/** Dims and marks the results busy while a filter change is loading. */
export function ResultsShell({ children }: { children: React.ReactNode }) {
  const { isPending } = useFilters();
  return (
    <div aria-busy={isPending} className={`transition-opacity duration-300 ${isPending ? "pointer-events-none opacity-40" : "opacity-100"}`}>
      {children}
    </div>
  );
}
