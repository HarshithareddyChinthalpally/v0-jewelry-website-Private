"use client";

/**
 * Product Filters Component
 * Sidebar filters for category and price range filtering
 */

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { CATEGORIES } from "@/lib/constants";
import { formatPrice } from "@/lib/helpers";
import type { Category } from "@/lib/types";

interface ProductFiltersProps {
  /** Currently selected category */
  selectedCategory: Category | "all";
  /** Callback when category changes */
  onCategoryChange: (category: Category | "all") => void;
  /** Current price range [min, max] */
  priceRange: [number, number];
  /** Callback when price range changes (fires on slider release) */
  onPriceRangeChange: (range: [number, number]) => void;
}

/**
 * ProductFilters - Renders filtering options for product listings
 */
export function ProductFilters({
  selectedCategory,
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
}: ProductFiltersProps) {
  // Local display value updates during drag, committed value fires API call
  const [localRange, setLocalRange] = useState<[number, number]>(priceRange);
  return (
    <div className="space-y-6">
      {/* Category Filter */}
      <div>
        <h3 className="mb-4 font-serif text-lg font-medium text-foreground">
          Categories
        </h3>
        <RadioGroup
          value={selectedCategory}
          onValueChange={(value) => onCategoryChange(value as Category | "all")}
          className="space-y-2"
        >
          <div className="flex items-center space-x-3">
            <RadioGroupItem value="all" id="category-all" />
            <Label
              htmlFor="category-all"
              className="cursor-pointer text-sm font-normal"
            >
              All Categories
            </Label>
          </div>
          {CATEGORIES.map((category) => (
            <div key={category.slug} className="flex items-center space-x-3">
              <RadioGroupItem
                value={category.slug}
                id={`category-${category.slug}`}
              />
              <Label
                htmlFor={`category-${category.slug}`}
                className="cursor-pointer text-sm font-normal"
              >
                {category.name}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      <Separator />

      {/* Price Range Filter */}
      <div>
        <h3 className="mb-4 font-serif text-lg font-medium text-foreground">
          Price Range
        </h3>
        <div className="space-y-4">
          <Slider
            value={localRange}
            onValueChange={(value) =>
              setLocalRange(value as [number, number])
            }
            onValueCommit={(value) =>
              onPriceRangeChange(value as [number, number])
            }
            min={0}
            max={10000}
            step={100}
            className="w-full"
          />
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{formatPrice(localRange[0])}</span>
            <span>{formatPrice(localRange[1])}</span>
          </div>
        </div>
      </div>

      <Separator />

      {/* Material Filter - Static for now */}
      <div>
        <h3 className="mb-4 font-serif text-lg font-medium text-foreground">
          Material
        </h3>
        <div className="space-y-2">
          {["Gold Plated", "Silver", "Kundan", "Meenakari", "Pearl"].map(
            (material) => (
              <label
                key={material}
                className="flex cursor-pointer items-center space-x-3"
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm">{material}</span>
              </label>
            )
          )}
        </div>
      </div>
    </div>
  );
}
