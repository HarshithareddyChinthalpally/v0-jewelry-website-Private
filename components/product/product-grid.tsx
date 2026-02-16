/**
 * Product Grid Component
 * Responsive grid layout for displaying multiple products
 * Supports loading states and empty states
 */

import { ProductCard, ProductCardSkeleton } from "./product-card";
import type { Product } from "@/lib/types";

// ============================================================================
// COMPONENT PROPS
// ============================================================================

interface ProductGridProps {
  /** Array of products to display */
  products: Product[];
  /** Number of columns on different screen sizes */
  columns?: {
    sm?: 1 | 2;
    md?: 2 | 3;
    lg?: 3 | 4;
    xl?: 4 | 5 | 6;
  };
  /** Show quick add to cart button on cards */
  showQuickAdd?: boolean;
  /** Loading state - shows skeletons */
  isLoading?: boolean;
  /** Number of skeleton items to show when loading */
  skeletonCount?: number;
  /** Message to display when no products found */
  emptyMessage?: string;
}

// ============================================================================
// GRID CLASSES HELPER
// ============================================================================

/**
 * Generate responsive grid classes based on column configuration
 */
function getGridClasses(columns: ProductGridProps["columns"]) {
  const sm = columns?.sm ?? 2;
  const md = columns?.md ?? 3;
  const lg = columns?.lg ?? 4;
  const xl = columns?.xl ?? 4;

  const colMap: Record<number, string> = {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
    5: "grid-cols-5",
    6: "grid-cols-6",
  };

  const mdMap: Record<number, string> = {
    2: "md:grid-cols-2",
    3: "md:grid-cols-3",
  };

  const lgMap: Record<number, string> = {
    3: "lg:grid-cols-3",
    4: "lg:grid-cols-4",
  };

  const xlMap: Record<number, string> = {
    4: "xl:grid-cols-4",
    5: "xl:grid-cols-5",
    6: "xl:grid-cols-6",
  };

  return `grid ${colMap[sm]} ${mdMap[md]} ${lgMap[lg]} ${xlMap[xl]} gap-4 md:gap-6`;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * ProductGrid - Displays products in a responsive grid layout
 * Handles loading and empty states automatically
 */
export function ProductGrid({
  products,
  columns = { sm: 2, md: 3, lg: 4, xl: 4 },
  showQuickAdd = true,
  isLoading = false,
  skeletonCount = 8,
  emptyMessage = "No products found",
}: ProductGridProps) {
  // Show loading skeletons
  if (isLoading) {
    return (
      <div className={getGridClasses(columns)}>
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  // Show empty state
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-24 h-24 mb-6 rounded-full bg-secondary flex items-center justify-center">
          <svg
            className="w-12 h-12 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">{emptyMessage}</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          Try adjusting your filters or search terms to find what you&apos;re looking for.
        </p>
      </div>
    );
  }

  // Render product grid
  return (
    <div className={getGridClasses(columns)}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          showQuickAdd={showQuickAdd}
        />
      ))}
    </div>
  );
}

// ============================================================================
// COMPACT GRID VARIANT
// ============================================================================

/**
 * ProductGridCompact - Smaller grid with more items per row
 * Useful for related products and recommendations
 */
export function ProductGridCompact({
  products,
  showQuickAdd = false,
  isLoading = false,
  skeletonCount = 6,
}: Omit<ProductGridProps, "columns" | "emptyMessage">) {
  return (
    <ProductGrid
      products={products}
      columns={{ sm: 2, md: 3, lg: 4, xl: 6 }}
      showQuickAdd={showQuickAdd}
      isLoading={isLoading}
      skeletonCount={skeletonCount}
      emptyMessage="No related products"
    />
  );
}
