import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import RevealObserver from "@/components/Reveal";
import SmoothScroll from "@/components/SmoothScroll";
import { AuthProvider } from "@/lib/auth";
import { CartProvider } from "@/lib/cart";
import { WishlistProvider } from "@/lib/wishlist";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
});

export const metadata: Metadata = {
  title: { default: "Ember & Oak Coffee Roasters", template: "%s · Ember & Oak" },
  description: "Small-batch specialty coffee and brew gear, roasted to order. A portfolio ecommerce build with Next.js and Django.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-cream">
          Skip to content
        </a>
        <AuthProvider>
          <CartProvider>
          <WishlistProvider>
            <Header />
            <main id="main" className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <RevealObserver />
            <SmoothScroll />
          </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
