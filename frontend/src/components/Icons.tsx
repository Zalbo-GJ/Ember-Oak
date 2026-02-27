type IconProps = React.SVGProps<SVGSVGElement> & { size?: number };

const base = (size: number, props: IconProps) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...props,
});

export function CheckIcon({ size = 18, ...props }: IconProps) {
  return <svg {...base(size, props)}><path d="M20 6 9 17l-5-5" /></svg>;
}

export function BagIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M6 7h12l-1 13H7z" />
      <path d="M9 7V6a3 3 0 0 1 6 0v1" />
    </svg>
  );
}

export function StarIcon({ size = 16, filled, ...props }: IconProps & { filled: boolean }) {
  return (
    <svg {...base(size, props)} fill={filled ? "currentColor" : "none"} strokeWidth={1.5}>
      <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
    </svg>
  );
}

export function ChevronDownIcon({ size = 14, ...props }: IconProps) {
  return <svg {...base(size, props)}><path d="m6 9 6 6 6-6" /></svg>;
}

export function ArrowRightIcon({ size = 16, ...props }: IconProps) {
  return <svg {...base(size, props)} strokeWidth={1.5}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
}

export function LeafIcon({ size = 22, ...props }: IconProps) {
  return (
    <svg {...base(size, props)} strokeWidth={1.4}>
      <path d="M5 19c0-8 6-14 15-14 0 9-6 15-14 15" />
      <path d="M5 19 13 11" />
    </svg>
  );
}

export function FlameIcon({ size = 22, ...props }: IconProps) {
  return (
    <svg {...base(size, props)} strokeWidth={1.4}>
      <path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-3 5-3 8a6 6 0 0 0 6 6z" />
    </svg>
  );
}

export function CupIcon({ size = 22, ...props }: IconProps) {
  return (
    <svg {...base(size, props)} strokeWidth={1.4}>
      <path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
      <path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17" />
      <path d="M8 3v3M12 3v3" />
    </svg>
  );
}

export function TruckIcon({ size = 22, ...props }: IconProps) {
  return (
    <svg {...base(size, props)} strokeWidth={1.4}>
      <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="18" r="1.6" />
      <circle cx="17.5" cy="18" r="1.6" />
    </svg>
  );
}
