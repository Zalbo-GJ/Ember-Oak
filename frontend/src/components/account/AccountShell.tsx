"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { BoxIcon, HeartIcon, LockIcon, PinIcon, RepeatIcon, UserIcon } from "@/components/Icons";
import Skeleton from "@/components/Skeleton";
import { useAuth } from "@/lib/auth";

const NAV = [
  { href: "/account", label: "Profile", Icon: UserIcon },
  { href: "/orders", label: "Orders", Icon: BoxIcon },
  { href: "/account/subscriptions", label: "Subscriptions", Icon: RepeatIcon },
  { href: "/wishlist", label: "Wishlist", Icon: HeartIcon },
  { href: "/account/addresses", label: "Addresses", Icon: PinIcon },
  { href: "/account/security", label: "Password", Icon: LockIcon },
];

export default function AccountShell({ children }: { children: React.ReactNode }) {
  const { user, ready, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const navRef = useRef<HTMLElement>(null);

  // On the mobile tab strip, keep the current tab in view.
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>("[aria-current=page]");
    if (!nav || !active) return;
    const a = active.getBoundingClientRect();
    const n = nav.getBoundingClientRect();
    nav.scrollLeft += a.left - n.left - (n.width - a.width) / 2;
  }, [pathname, user]);

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, router, pathname]);

  if (!ready || !user) {
    return <div className="mx-auto max-w-6xl px-4 py-16"><Skeleton lines={5} label="Loading your account" /></div>;
  }

  const since = new Date(user.date_joined).toLocaleDateString(undefined, { month: "long", year: "numeric" });

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-14 sm:px-6 lg:px-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-8">
        <div>
          <p className="eyebrow text-muted">Member since {since}</p>
          <h1 className="mt-3 font-display text-5xl font-light tracking-tight">
            Hello, <span className="italic">{user.first_name || user.username}</span>
          </h1>
        </div>
        <button type="button" onClick={() => { logout(); router.push("/"); }} className="min-h-11 text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
          Sign out
        </button>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_1fr]">
        <nav ref={navRef} aria-label="Account" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          <ul className="flex gap-2 lg:flex-col lg:gap-1">
            {NAV.map(({ href, label, Icon }) => {
              const active = pathname === href;
              return (
                <li key={href} className="shrink-0">
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center gap-3 rounded-full px-4 text-sm transition-colors lg:rounded-xl ${
                      active ? "bg-ink text-cream" : "text-muted hover:bg-surface hover:text-ink"
                    }`}
                  >
                    <Icon size={17} /> {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
