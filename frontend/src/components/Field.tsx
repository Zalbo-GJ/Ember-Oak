export default function Field({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block text-sm">
      <span className="text-muted">{label}</span>
      <input
        {...props}
        className="mt-1 w-full rounded-xl border border-line bg-white/60 px-4 py-2.5 text-ink transition-colors"
      />
    </label>
  );
}
