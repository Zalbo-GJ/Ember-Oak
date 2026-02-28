const LABELS = ["Light", "Light-medium", "Medium", "Medium-dark", "Dark"];

export default function RoastMeter({ level }: { level: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted">Roast</span>
        <span className="font-medium">{LABELS[level - 1]}</span>
      </div>
      <div className="mt-2 grid grid-cols-5 gap-1" role="img" aria-label={`Roast level ${level} of 5, ${LABELS[level - 1]}`}>
        {LABELS.map((l, i) => (
          <span key={l} className={`h-1.5 rounded-full ${i < level ? "bg-ink" : "bg-line"}`} />
        ))}
      </div>
    </div>
  );
}
