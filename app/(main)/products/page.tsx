"use client";

/**
 * Products Listing Page
 * Displays all products with filtering, sorting, and search capabilities
 * Supports category filtering and search via URL search params
 */

import { useState, useEffect, useMemo, useRef, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ProductGrid } from "@/components/product/product-grid";
import { ProductFilters } from "@/components/product/product-filters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { SlidersHorizontal, Grid3X3, Grid2X2, Search, Loader2, X } from "lucide-react";
import { api } from "@/lib/api";
import { CATEGORIES, SORT_OPTIONS } from "@/lib/constants";
import type { Product, Category, SortOption } from "@/lib/types";

/** Products page content with search params */
function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const categoryParam = searchParams.get("category");
  const searchParam = searchParams.get("search");

  // State management
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtering, setFiltering] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | "all">(
    (categoryParam as Category) || "all",
  );
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [searchQuery, setSearchQuery] = useState(searchParam || "");
  const [activeSearch, setActiveSearch] = useState(searchParam || "");
  const [gridCols, setGridCols] = useState<2 | 3>(3);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Track request to avoid race conditions
  const requestRef = useRef(0);
  const searchTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch products when filters change
  const fetchProducts = useCallback(async (isInitial: boolean = false) => {
    const currentRequest = ++requestRef.current;

    // Show skeleton on initial load, subtle indicator on filter changes
    if (isInitial) {
      setLoading(true);
    } else {
      setFiltering(true);
    }

    try {
      const isDefaultRange = priceRange[0] === 0 && priceRange[1] === 10000;
      const data = await api.products.getAll({
        category: selectedCategory === "all" ? undefined : selectedCategory,
        sortBy,
        minPrice: isDefaultRange ? undefined : priceRange[0],
        maxPrice: isDefaultRange ? undefined : priceRange[1],
        search: activeSearch || undefined,
        limit: 48,
      });
      // Only update if this is still the latest request
      if (currentRequest === requestRef.current) {
        setProducts(data);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      if (currentRequest === requestRef.current) {
        setLoading(false);
        setFiltering(false);
      }
    }
  }, [selectedCategory, sortBy, priceRange, activeSearch]);

  // Initial fetch + re-fetch on filter changes
  useEffect(() => {
    const isInitial = products.length === 0;
    fetchProducts(isInitial);
  }, [fetchProducts]);

  // Update category when URL param changes
  useEffect(() => {
    if (categoryParam && CATEGORIES.some((c) => c.slug === categoryParam)) {
      setSelectedCategory(categoryParam as Category);
    }
  }, [categoryParam]);

  // Update search when URL param changes
  useEffect(() => {
    if (searchParam) {
      setSearchQuery(searchParam);
      setActiveSearch(searchParam);
    }
  }, [searchParam]);

  // Handle search submit
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchQuery.trim());
  };

  // Handle search input with debounce
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      setActiveSearch(value.trim());
    }, 500);
  };

  // Clear search
  const clearSearch = () => {
    setSearchQuery("");
    setActiveSearch("");
    // Remove search param from URL
    if (searchParam) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("search");
      const newUrl = params.toString() ? `/products?${params}` : "/products";
      router.replace(newUrl);
    }
  };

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
            {activeSearch
              ? `Search: "${activeSearch}"`
              : currentCategory
                ? currentCategory.name
                : "All Jewelry"}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {activeSearch
              ? `Showing results for "${activeSearch}"`
              : currentCategory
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
            <div className="mb-6 flex flex-col gap-4">
              {/* Search Bar */}
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search products by name..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-9 pr-9"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </form>

              {/* Filter controls row */}
              <div className="flex flex-wrap items-center justify-between gap-4">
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
                    {filtering && (
                      <Loader2 className="ml-2 inline h-3 w-3 animate-spin" />
                    )}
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
              <div className={filtering ? "opacity-60 transition-opacity" : ""}>
                <ProductGrid products={products} columns={gridCols} />
              </div>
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
                    clearSearch();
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
