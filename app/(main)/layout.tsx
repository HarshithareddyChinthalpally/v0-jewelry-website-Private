import React from "react";
/**
 * Main Layout Component
 * Wraps all main site pages with navbar and footer
 * Used for shop, product, cart, and account pages
 */

import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

/**
 * MainLayout - Layout for main site pages
 * @param children - Page content to render between navbar and footer
 */
export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Sticky navigation bar */}
      <Navbar />

      {/* Main content area - grows to fill available space */}
      <main className="flex-1">{children}</main>

      {/* Site-wide footer */}
      <Footer />
    </div>
  );
}
