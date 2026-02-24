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
    title: "Secure Delivery",
    description: "Insured & tracked shipping",
  },
];

// ============================================================================
// PAGE COMPONENT
// ============================================================================

export default function HomePage() {
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [budgetPicks, setBudgetPicks] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug: string; image?: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [arrivals, featured, sellers, trend, budget, cats] = await Promise.all([
          api.products.getNew(),
          api.products.getFeatured(),
          api.products.getBestsellers(),
          api.products.getTrending(),
          api.products.getBudgetPicks(),
          api.products.getCategories(),
        ]);
        setNewArrivals(arrivals);
        setFeaturedProducts(featured);
        setBestSellers(sellers);
        setTrending(trend);
        setBudgetPicks(budget);
        setCategories(cats);
      } catch (error) {
        console.error("Failed to fetch homepage data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Fallback: featured products, then new arrivals
  const fallback = featuredProducts.length > 0
    ? featuredProducts.slice(0, 4)
    : newArrivals.slice(0, 4);

  // Build hero slides — use any available product images across all fetched sections
  const heroPool = [...featuredProducts, ...newArrivals, ...bestSellers, ...trending, ...budgetPicks];
  const heroImages = Array.from(
    new Map(heroPool.filter((p) => p.images?.[0]).map((p) => [p.id, p.images[0]])).values()
  ).slice(0, 3) as string[];

  const heroSlides = heroImages.length >= 1
    ? [
        {
          id: 1,
          title: "Featured Collection",
          subtitle: "Timeless Elegance",
          description: "Discover exquisite jewelry handcrafted for every occasion",
          image: heroImages[0],
          ctaText: "Shop Now",
          ctaLink: "/products",
          alignment: "left" as const,
        },
        ...(heroImages[1]
          ? [
              {
                id: 2,
                title: "New Arrivals",
                subtitle: "Fresh Designs",
                description: "Explore our latest collection of handcrafted jewelry pieces",
                image: heroImages[1],
                ctaText: "Explore Now",
                ctaLink: "/products",
                alignment: "center" as const,
              },
            ]
          : []),
        ...(heroImages[2]
          ? [
              {
                id: 3,
                title: "Our Collections",
                subtitle: "Heritage Craftsmanship",
                description: "Authentic South Indian jewelry with modern sensibilities",
                image: heroImages[2],
                ctaText: "View All",
                ctaLink: "/products",
                alignment: "right" as const,
              },
            ]
          : []),
      ]
    : undefined; // undefined → HeroCarousel falls back to its defaultSlides

  return (
    <>
      {/* Hero Carousel — uses real product images once loaded */}
      <HeroCarousel slides={heroSlides} />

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
      <CategoryCards limit={8} categories={categories} />

      {/* New Arrivals Section */}
      {!loading && (
        <NewArrivalsSection
          products={newArrivals.length > 0 ? newArrivals : fallback}
        />
      )}

      {/* Best Sellers Section */}
      {!loading && (
        <BestSellersSection
          products={bestSellers.length > 0 ? bestSellers : fallback}
        />
      )}

      {/* Featured Collections Grid */}
      <FeaturedCategories categories={categories} />

      {/* Trending Section */}
      {!loading && (
        <TrendingSection
          products={trending.length > 0 ? trending : newArrivals.slice(0, 8)}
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
          products={budgetPicks.length > 0 ? budgetPicks : fallback}
        />
      )}

      {/* Traditional & South Indian — show if featured or new arrivals exist */}
      {!loading && fallback.length > 0 && (
        <ProductSection
          title="Traditional & South Indian"
          subtitle="Timeless designs inspired by heritage"
          products={fallback}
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
