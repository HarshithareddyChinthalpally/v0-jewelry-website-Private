"use client";

/**
 * Products Listing Page
 * Displays all products with filtering and sorting capabilities
 * Supports category filtering via URL search params
 */

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ProductGrid } from "@/components/product/product-grid";
import { ProductFilters } from "@/components/product/product-filters";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { SlidersHorizontal, Grid3X3, Grid2X2 } from "lucide-react";
import { api } from "@/lib/api";
import { CATEGORIES, SORT_OPTIONS } from "@/lib/constants";
import type { Product, Category, SortOption } from "@/lib/types";

/** Products page content with search params */
function ProductsContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");

  // State management
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<Category | "all">(
    (categoryParam as Category) || "all",
  );
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [gridCols, setGridCols] = useState<2 | 3>(3);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Fetch products on mount
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const data = await api.products.getAll({
          category: selectedCategory === "all" ? undefined : selectedCategory,
          sortBy,
          minPrice: priceRange[0],
          maxPrice: priceRange[1],
        });
        setProducts(data);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategory, sortBy, priceRange]);

  // Update category when URL param changes
  useEffect(() => {
    if (categoryParam && CATEGORIES.some((c) => c.slug === categoryParam)) {
      setSelectedCategory(categoryParam as Category);
    }
  }, [categoryParam]);

  // Get current category info
  const currentCategory = useMemo(() => {
    if (selectedCategory === "all") return null;
    return CATEGORIES.find((c) => c.slug === selectedCategory);
  }, [selectedCategory]);

  // Filter sidebar content
  const filterContent = (
    <ProductFilters
      selectedCategory={selectedCategory}
      onCategoryChange={setSelectedCategory}
      priceRange={priceRange}
      onPriceRangeChange={setPriceRange}
    />
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Page Header */}
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {currentCategory ? currentCategory.name : "All Jewelry"}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {currentCategory
              ? currentCategory.description
              : "Explore our complete collection of handcrafted Indian jewelry"}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex gap-8">
          {/* Desktop Filters Sidebar */}
          <aside className="hidden w-64 shrink-0 lg:block">
            <div className="sticky top-24">{filterContent}</div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {/* Mobile Filter Button */}
                <Sheet
                  open={mobileFiltersOpen}
                  onOpenChange={setMobileFiltersOpen}
                >
                  <SheetTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="lg:hidden bg-transparent"
                    >
                      <SlidersHorizontal className="mr-2 h-4 w-4" />
                      Filters
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-80 overflow-y-auto">
                    <div className="py-4">{filterContent}</div>
                  </SheetContent>
                </Sheet>

                {/* Results Count */}
                <span className="text-sm text-muted-foreground">
                  {loading ? "Loading..." : `${products.length} products`}
                </span>
              </div>

              <div className="flex items-center gap-3">
                {/* Sort Dropdown */}
                <Select
                  value={sortBy}
                  onValueChange={(value) => setSortBy(value as SortOption)}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Grid Toggle (Desktop) */}
                <div className="hidden items-center gap-1 sm:flex">
                  <Button
                    variant={gridCols === 2 ? "secondary" : "ghost"}
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => setGridCols(2)}
                    aria-label="Show 2 columns"
                  >
                    <Grid2X2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={gridCols === 3 ? "secondary" : "ghost"}
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => setGridCols(3)}
                    aria-label="Show 3 columns"
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Product Grid */}
            {loading ? (
              <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="space-y-3">
                    <Skeleton className="aspect-square w-full rounded-lg" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : products.length > 0 ? (
              <ProductGrid products={products} columns={gridCols} />
            ) : (
              <div className="py-16 text-center">
                <p className="text-lg text-muted-foreground">
                  No products found matching your criteria
                </p>
                <Button
                  variant="outline"
                  className="mt-4 bg-transparent"
                  onClick={() => {
                    setSelectedCategory("all");
                    setPriceRange([0, 10000]);
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Products page with Suspense boundary */
export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background">
          <div className="border-b border-border bg-card">
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
              <Skeleton className="h-10 w-48" />
              <Skeleton className="mt-2 h-5 w-96" />
            </div>
          </div>
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
