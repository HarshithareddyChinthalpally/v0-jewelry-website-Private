/**
 * Product Section Component
 * Reusable section for displaying product collections on the homepage
 * Supports grid and slider layouts with customizable styling
 */

"use client";

import { useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProductCard, ProductCardSkeleton } from "@/components/product/product-card";
import type { Product } from "@/lib/types";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

// ============================================================================
// COMPONENT PROPS
// ============================================================================

interface ProductSectionProps {
  /** Section title */
  title: string;
  /** Section subtitle */
  subtitle?: string;
  /** Products to display */
  products: Product[];
  /** Display mode: grid or slider */
  layout?: "grid" | "slider";
  /** Background style */
  background?: "default" | "muted" | "accent";
  /** Show "View All" link */
  showViewAll?: boolean;
  /** Link for "View All" button */
  viewAllLink?: string;
  /** Loading state */
  isLoading?: boolean;
  /** Number of products to show (for grid) */
  limit?: number;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * ProductSection - Reusable product collection section
 * Used throughout homepage for different product collections
 */
export function ProductSection({
  title,
  subtitle,
  products,
  layout = "grid",
  background = "default",
  showViewAll = true,
  viewAllLink = "/products",
  isLoading = false,
  limit = 8,
}: ProductSectionProps) {
  // Ref for slider scrolling
  const sliderRef = useRef<HTMLDivElement>(null);

  // Get background classes
  const bgClasses = {
    default: "bg-background",
    muted: "bg-secondary/30",
    accent: "bg-accent/10",
  };

  // Limit products for grid layout
  const displayProducts = layout === "grid" ? products.slice(0, limit) : products;

  // --------------------------------------------------------------------------
  // SLIDER NAVIGATION
  // --------------------------------------------------------------------------

  const scrollSlider = (direction: "left" | "right") => {
    if (!sliderRef.current) return;

    const scrollAmount = sliderRef.current.offsetWidth * 0.8;
    sliderRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  // --------------------------------------------------------------------------
  // RENDER LOADING STATE
  // --------------------------------------------------------------------------

  if (isLoading) {
    return (
      <section className={`py-12 md:py-16 lg:py-20 ${bgClasses[background]}`}>
        <div className="container mx-auto px-4">
          {/* Header Skeleton */}
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="h-8 w-48 bg-secondary rounded mb-2 animate-pulse" />
              <div className="h-4 w-64 bg-secondary rounded animate-pulse" />
            </div>
          </div>

          {/* Products Skeleton */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: limit }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  // --------------------------------------------------------------------------
  // RENDER EMPTY STATE
  // --------------------------------------------------------------------------

  if (products.length === 0) {
    return null;
  }

  // --------------------------------------------------------------------------
  // RENDER
  // --------------------------------------------------------------------------

  return (
    <section className={`py-12 md:py-16 lg:py-20 ${bgClasses[background]}`}>
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-serif font-semibold text-foreground mb-2">
              {title}
            </h2>
            {subtitle && (
              <p className="text-muted-foreground max-w-md">{subtitle}</p>
            )}
          </div>

          {/* View All / Slider Controls */}
          <div className="flex items-center gap-2">
            {layout === "slider" && (
              <>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => scrollSlider("left")}
                  aria-label="Scroll left"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => scrollSlider("right")}
                  aria-label="Scroll right"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </>
            )}
            {showViewAll && (
              <Link href={viewAllLink}>
                <Button variant="ghost" className="group">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Products Display */}
        {layout === "slider" ? (
          // Slider Layout
          <div
            ref={sliderRef}
            className="flex gap-4 md:gap-6 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-4"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {displayProducts.map((product) => (
              <div
                key={product.id}
                className="flex-shrink-0 w-[45%] sm:w-[30%] md:w-[23%] lg:w-[18%] snap-start"
              >
                <ProductCard product={product} showQuickAdd={false} />
              </div>
            ))}
          </div>
        ) : (
          // Grid Layout
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ============================================================================
// PRESET SECTIONS
// ============================================================================

/**
 * NewArrivalsSection - Section preset for new arrivals
 */
export function NewArrivalsSection({ products, isLoading }: { products: Product[]; isLoading?: boolean }) {
  return (
    <ProductSection
      title="New Arrivals"
      subtitle="Fresh designs just added to our collection"
      products={products}
      layout="slider"
      viewAllLink="/products?badge=new"
      isLoading={isLoading}
    />
  );
}

/**
 * BestSellersSection - Section preset for best sellers
 */
export function BestSellersSection({ products, isLoading }: { products: Product[]; isLoading?: boolean }) {
  return (
    <ProductSection
      title="Best Sellers"
      subtitle="Our most loved pieces by customers"
      products={products}
      layout="grid"
      background="muted"
      viewAllLink="/products?badge=bestseller"
      isLoading={isLoading}
      limit={4}
    />
  );
}

/**
 * TrendingSection - Section preset for trending products
 */
export function TrendingSection({ products, isLoading }: { products: Product[]; isLoading?: boolean }) {
  return (
    <ProductSection
      title="Trending Now"
      subtitle="What everyone is wearing this season"
      products={products}
      layout="slider"
      viewAllLink="/products?badge=trending"
      isLoading={isLoading}
    />
  );
}

/**
 * BudgetPicksSection - Section preset for budget-friendly items
 */
export function BudgetPicksSection({ products, isLoading }: { products: Product[]; isLoading?: boolean }) {
  return (
    <ProductSection
      title="Budget Picks"
      subtitle="Beautiful jewelry under Rs. 1000"
      products={products}
      layout="grid"
      background="accent"
      viewAllLink="/products?maxPrice=1000"
      isLoading={isLoading}
      limit={4}
    />
  );
}
