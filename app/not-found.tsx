/**
 * Custom 404 Not Found Page
 * Shown whenever Next.js can't match a route or notFound() is called.
 */

import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { BRAND_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Page Not Found | ${BRAND_NAME}`,
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="flex flex-col min-h-screen bg-[#faf9f7]">
      {/* Minimal header */}
      <header className="border-b px-6 py-4">
        <Link href="/" className="font-serif text-xl font-semibold tracking-wide">
          {BRAND_NAME}
        </Link>
      </header>

      {/* 404 content */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 text-center gap-6">
        <p className="text-8xl font-serif font-light text-[#c9a96e]">404</p>

        <div>
          <h1 className="text-2xl font-semibold mb-2">Page not found</h1>
          <p className="text-muted-foreground max-w-sm">
            The page you&apos;re looking for doesn&apos;t exist or may have been moved.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button asChild>
            <Link href="/">Go to homepage</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/products">Browse jewelry</Link>
          </Button>
        </div>

        {/* Quick links */}
        <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {[
            { href: "/products?category=earrings", label: "Earrings" },
            { href: "/products?category=necklaces", label: "Necklaces" },
            { href: "/products?category=bangles", label: "Bangles" },
            { href: "/products?category=rings", label: "Rings" },
          ].map(({ href, label }) => (
            <Link key={href} href={href} className="hover:text-foreground transition-colors">
              {label}
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
