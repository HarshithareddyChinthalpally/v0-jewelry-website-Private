import React from "react"
/**
 * Root Layout Component
 * Sets up global fonts, metadata, and providers for the application
 * All pages inherit from this layout
 */

import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/context/auth-context";
import { CartProvider } from "@/context/cart-context";
import { WishlistProvider } from "@/context/wishlist-context";
import { BRAND_NAME, BRAND_DESCRIPTION } from "@/lib/constants";
import "./globals.css";

/** Elegant serif font for headings and branding */
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

/** Clean sans-serif font for body text */
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

/** SEO metadata for the entire site */
export const metadata: Metadata = {
  title: {
    default: `${BRAND_NAME} - Elegant Indian Jewelry`,
    template: `%s | ${BRAND_NAME}`,
  },
  description: BRAND_DESCRIPTION,
  keywords: [
    "Indian jewelry",
    "traditional jewelry",
    "earrings",
    "necklaces",
    "bangles",
    "bracelets",
    "rings",
    "gold plated jewelry",
    "women jewelry",
    "ethnic jewelry",
  ],
  authors: [{ name: BRAND_NAME }],
  creator: BRAND_NAME,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: BRAND_NAME,
    title: `${BRAND_NAME} - Elegant Indian Jewelry`,
    description: BRAND_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND_NAME} - Elegant Indian Jewelry`,
    description: BRAND_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
    generator: 'v0.app'
};

/** Viewport settings for optimal mobile experience */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f6f3" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1614" },
  ],
};

/**
 * RootLayout - Wraps all pages with global providers and styles
 * @param children - Page content to render
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="font-sans antialiased">
        {/* Auth provider for user state management */}
        <AuthProvider>
          {/* Cart provider for shopping cart state */}
          <CartProvider>
            {/* Wishlist provider for heart-button state across all product cards */}
            <WishlistProvider>
              {children}
              {/* Toast notifications component */}
              <Toaster />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
        {/* Vercel Analytics for usage tracking */}
        <Analytics />
      </body>
    </html>
  );
}
