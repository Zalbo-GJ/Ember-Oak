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

export function MenuIcon({ size = 22, ...props }: IconProps) {
  return <svg {...base(size, props)} strokeWidth={1.5}><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
}

export function CloseIcon({ size = 22, ...props }: IconProps) {
  return <svg {...base(size, props)} strokeWidth={1.5}><path d="M6 6l12 12M18 6 6 18" /></svg>;
}

export function PlusIcon({ size = 16, ...props }: IconProps) {
  return <svg {...base(size, props)} strokeWidth={1.5}><path d="M12 5v14M5 12h14" /></svg>;
}

export function HeartIcon({ size = 20, filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg {...base(size, props)} fill={filled ? "currentColor" : "none"}>
      <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.7 7.9 3.8 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.4 0 5.5 3.4 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" />
    </svg>
  );
}

export function UserIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

export function PinIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" />
      <circle cx="12" cy="9" r="2.5" />
    </svg>
  );
}

export function LockIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function BoxIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
      <path d="m3 8 9 5 9-5M12 13v8" />
    </svg>
  );
}

export function RepeatIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="m17 2 4 4-4 4" />
      <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
      <path d="m7 22-4-4 4-4" />
      <path d="M21 13v1a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

export function CalendarIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}
