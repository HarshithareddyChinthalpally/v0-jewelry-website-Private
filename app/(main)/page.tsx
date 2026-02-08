/**
 * Home Page Component
 * Main landing page for the jewelry website
 * Features hero carousel, categories, and product sections
 * Fetches real product data from backend API
 */

"use client";

import { useState, useEffect } from "react";
import { HeroCarousel } from "@/components/home/hero-carousel";
import {
  CategoryCards,
  FeaturedCategories,
} from "@/components/home/category-cards";
import {
  ProductSection,
  NewArrivalsSection,
  BestSellersSection,
  TrendingSection,
  BudgetPicksSection,
} from "@/components/home/product-section";
import { BRAND_NAME } from "@/lib/constants";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles, Truck, Shield, RefreshCw } from "lucide-react";

// ============================================================================
// FEATURES DATA
// ============================================================================

const features = [
  {
    icon: Sparkles,
    title: "Premium Quality",
    description: "Handcrafted with finest materials",
  },
  {
    icon: Truck,
    title: "Free Shipping",
    description: "On orders above Rs. 999",
  },
  {
    icon: Shield,
    title: "Secure Payment",
    description: "100% secure transactions",
  },
  {
    icon: RefreshCw,
    title: "Easy Returns",
    description: "7-day return policy",
  },
];

// ============================================================================
// PAGE COMPONENT
// ============================================================================

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allProducts, featured] = await Promise.all([
          api.products.getAll({ limit: 20 }),
          api.products.getFeatured(),
        ]);
        setProducts(allProducts);
        setFeaturedProducts(featured);
      } catch (error) {
        console.error("Failed to fetch homepage data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter products by badge/category for different sections
  const newArrivals = products.filter((p) => p.badge === "new");
  const bestSellers = featuredProducts.length > 0
    ? featuredProducts.filter((p) => p.badge === "bestseller")
    : products.filter((p) => p.badge === "bestseller");
  const trending = products.filter((p) => p.badge === "trending");
  const budgetPicks = products.filter(
    (p) => (p.discountedPrice || p.price) < 1000,
  );

  // Fallback slices for sections with no matching products
  const fallbackProducts = products.slice(0, 4);

  return (
    <>
      {/* Hero Carousel */}
      <HeroCarousel />

      {/* Features Bar */}
      <section className="border-y border-border bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="flex items-center gap-3 py-4 md:py-6 px-4 md:px-6"
              >
                <feature.icon className="h-6 w-6 md:h-8 md:w-8 text-primary shrink-0" />
                <div>
                  <h3 className="text-sm font-medium text-foreground">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-muted-foreground hidden md:block">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Category Cards */}
      <CategoryCards limit={8} />

      {/* New Arrivals Section */}
      {!loading && (
        <NewArrivalsSection
          products={
            newArrivals.length > 0 ? newArrivals : fallbackProducts
          }
        />
      )}

      {/* Best Sellers Section */}
      {!loading && (
        <BestSellersSection
          products={
            bestSellers.length > 0 ? bestSellers : fallbackProducts
          }
        />
      )}

      {/* Featured Collections Grid */}
      <FeaturedCategories />

      {/* Trending Section */}
      {!loading && (
        <TrendingSection
          products={trending.length > 0 ? trending : fallbackProducts}
        />
      )}

      {/* Promotional Banner */}
      <section className="py-12 md:py-16 lg:py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-serif font-semibold mb-4">
            Wedding Season Special
          </h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto mb-6">
            Celebrate love with our exclusive bridal collection. Get up to 30%
            off on selected wedding jewelry sets.
          </p>
          <Link href="/products?occasion=wedding">
            <Button variant="secondary" size="lg" className="font-medium">
              Shop Wedding Collection
            </Button>
          </Link>
        </div>
      </section>

      {/* Budget Picks Section */}
      {!loading && (
        <BudgetPicksSection
          products={
            budgetPicks.length > 0 ? budgetPicks : fallbackProducts
          }
        />
      )}

      {/* Occasion Based Section */}
      {!loading && products.length > 0 && (
        <ProductSection
          title="Traditional & South Indian"
          subtitle="Timeless designs inspired by heritage"
          products={
            products.filter(
              (p) => p.material === "Temple" || p.material === "Kundan",
            ).length > 0
              ? products.filter(
                  (p) => p.material === "Temple" || p.material === "Kundan",
                )
              : fallbackProducts
          }
          layout="grid"
          background="muted"
          viewAllLink="/products?occasion=traditional"
          limit={4}
        />
      )}

      {/* Newsletter Section */}
      <section className="py-12 md:py-16 lg:py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-serif font-semibold text-foreground mb-3">
              Join Our Family
            </h2>
            <p className="text-muted-foreground mb-6">
              Subscribe to get exclusive offers, early access to new
              collections, and styling tips delivered to your inbox.
            </p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Button type="submit" size="lg">
                Subscribe
              </Button>
            </form>
            <p className="text-xs text-muted-foreground mt-4">
              By subscribing, you agree to receive marketing communications from{" "}
              {BRAND_NAME}.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
