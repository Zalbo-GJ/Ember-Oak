"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { BagIcon, ChevronDownIcon, CloseIcon, HeartIcon, MenuIcon } from "./Icons";

const NAV = [
  { href: "/shop?category=single-origin", label: "Single origin" },
  { href: "/shop?category=blends", label: "Blends" },
  { href: "/shop?category=brew-gear", label: "Brew gear" },
  { href: "/subscriptions", label: "Subscriptions" },
  { href: "/#story", label: "Our story" },
];

const ADMIN_URL = `${process.env.NEXT_PUBLIC_API_URL?.replace(/\/api$/, "") ?? "http://localhost:8000"}/admin/`;

export default function Header() {
  const { count, ready, openDrawer } = useCart();
  const { user, logout } = useAuth();
  const wishlist = useWishlist();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const overHero = pathname === "/" && !scrolled && !menuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!accountOpen) return;
    const close = (e: MouseEvent) => {
      if (!accountRef.current?.contains(e.target as Node)) setAccountOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [accountOpen]);

  const loginHref = ["/login", "/register"].includes(pathname) ? "/login" : `/login?next=${encodeURIComponent(pathname)}`;
  const linkTone = overHero ? "text-cream/85 hover:text-cream" : "text-muted hover:text-ink";

  return (
    <>
      <div className="bg-espresso px-4 py-2.5 text-center text-xs tracking-wide text-cream/80">
        Free shipping on orders over $50 · Roasted to order, shipped within 48 hours
      </div>
      <header
        className={`sticky top-0 z-40 transition-colors duration-500 ${
          overHero ? "border-b border-transparent bg-transparent" : "border-b border-line/70 bg-cream/90 backdrop-blur-md"
        } ${pathname === "/" ? "-mb-[72px]" : ""}`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-10">
          <button
            className={`-ml-2 grid size-11 place-items-center rounded-full lg:hidden ${overHero ? "text-cream" : "text-ink"}`}
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>

          <Link
            href="/"
            className={`font-display text-2xl font-medium tracking-tight transition-colors max-lg:absolute max-lg:left-1/2 max-lg:-translate-x-1/2 ${overHero ? "text-cream" : "text-ink"}`}
          >
            Ember <span className={`italic ${overHero ? "text-gold" : "text-ember"}`}>&amp;</span> Oak
          </Link>

          <nav className="ml-10 hidden gap-8 text-sm lg:flex" aria-label="Main">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={`py-2 transition-colors ${linkTone}`}>
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1 text-sm sm:gap-3">
            {user ? (
              <div className="relative hidden sm:block" ref={accountRef}>
                <button
                  onClick={() => setAccountOpen((o) => !o)}
                  onKeyDown={(e) => e.key === "Escape" && setAccountOpen(false)}
                  className={`inline-flex min-h-11 items-center gap-1 rounded-full px-3 transition-colors ${linkTone}`}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                >
                  {user.first_name || user.username} <ChevronDownIcon />
                </button>
                {accountOpen && (
                  <div role="menu" className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-line bg-paper p-1.5 text-ink shadow-xl">
                    <p role="none" className="px-3 pb-1.5 pt-2 text-xs text-muted">Signed in as {user.username}</p>
                    <Link role="menuitem" href="/account" className="block rounded-lg px-3 py-2.5 hover:bg-surface">Account</Link>
                    <Link role="menuitem" href="/orders" className="block rounded-lg px-3 py-2.5 hover:bg-surface">My orders</Link>
                    <Link role="menuitem" href="/account/addresses" className="block rounded-lg px-3 py-2.5 hover:bg-surface">Addresses</Link>
                    {user.is_staff && <a role="menuitem" href={ADMIN_URL} className="block rounded-lg px-3 py-2.5 hover:bg-surface">Store admin</a>}
                    <button role="menuitem" onClick={logout} className="block w-full rounded-lg px-3 py-2.5 text-left hover:bg-surface">Sign out</button>
                  </div>
                )}
              </div>
            ) : (
              <Link href={loginHref} className={`hidden min-h-11 items-center px-3 transition-colors sm:inline-flex ${linkTone}`}>
                Sign in
              </Link>
            )}
            <Link
              href="/wishlist"
              aria-label={wishlist.ready && wishlist.count > 0 ? `Wishlist, ${wishlist.count} saved` : "Wishlist"}
              className={`relative grid size-11 place-items-center rounded-full transition-colors ${overHero ? "text-cream hover:bg-cream/10" : "text-ink hover:bg-surface"}`}
            >
              <HeartIcon size={21} />
              {wishlist.ready && wishlist.count > 0 && (
                <span key={wishlist.count} className={`absolute right-0.5 top-0.5 grid min-w-5 animate-[pop_0.4s_ease-out] place-items-center rounded-full px-1 text-[0.65rem] font-semibold tabular-nums ${overHero ? "bg-cream text-ink" : "bg-ember text-cream"}`}>
                  {wishlist.count}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={openDrawer}
              aria-label={ready && count > 0 ? `Open cart, ${count} item${count === 1 ? "" : "s"}` : "Open cart"}
              aria-haspopup="dialog"
              className={`relative grid size-11 place-items-center rounded-full transition-colors ${overHero ? "text-cream hover:bg-cream/10" : "text-ink hover:bg-surface"}`}
            >
              <BagIcon size={22} />
              {ready && count > 0 && (
                <span key={count} className={`absolute right-0.5 top-0.5 grid min-w-5 animate-[pop_0.4s_ease-out] place-items-center rounded-full px-1 text-[0.65rem] font-semibold tabular-nums ${overHero ? "bg-cream text-ink" : "bg-ink text-cream"}`}>
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav id="mobile-menu" aria-label="Mobile" className="border-t border-line bg-cream px-4 pb-8 pt-4 lg:hidden">
            <ul className="divide-y divide-line">
              {[{ href: "/shop", label: "Shop all" }, ...NAV].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} onClick={() => setMenuOpen(false)} className="block py-4 font-display text-2xl">{n.label}</Link>
                </li>
              ))}
              {user ? (
                <>
                  <li><Link href="/account" className="block py-4 text-muted">Account</Link></li>
                  <li><Link href="/orders" className="block py-4 text-muted">My orders</Link></li>
                  <li><Link href="/wishlist" className="block py-4 text-muted">Wishlist</Link></li>
                  <li><button onClick={logout} className="block w-full py-4 text-left text-muted">Sign out</button></li>
                </>
              ) : (
                <>
                  <li><Link href="/wishlist" className="block py-4 text-muted">Wishlist</Link></li>
                  <li><Link href={loginHref} className="block py-4 text-muted">Sign in</Link></li>
                </>
              )}
            </ul>
          </nav>
        )}
      </header>
    </>
  );
}
