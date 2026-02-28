/** Layout-stable placeholder shown while client data loads. */
export default function Skeleton({ lines = 3, label = "Loading" }: { lines?: number; label?: string }) {
  return (
    <div aria-busy="true" aria-live="polite" className="animate-pulse space-y-4">
      <span className="sr-only">{label}…</span>
      <div className="h-10 w-56 rounded-lg bg-surface" />
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="h-16 rounded-xl bg-surface" />
      ))}
    </div>
  );
}
