/**
 * Category Cards Component
 * Grid display of product categories with images and links
 * Features hover effects and responsive layout
 */

import Link from "next/link";
import Image from "next/image";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { categoryImageUrl } from "@/lib/utils";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  image?: string;
}

// ============================================================================
// CATEGORY IMAGE MAPPING
// ============================================================================

/** Map category slugs to their images */
const categoryImages: Record<string, string> = {
  earrings: "/categories/earrings.jpg",
  necklaces: "/categories/necklaces.jpg",
  bangles: "/categories/bangles.jpg",
  bracelets: "/categories/bracelets.jpg",
  rings: "/categories/rings.jpg",
  anklets: "/categories/anklets.jpg",
  "hair-accessories": "/categories/hair-accessories.jpg",
  "combo-sets": "/categories/combo-sets.jpg",
};

// ============================================================================
// COMPONENT PROPS
// ============================================================================

interface CategoryCardsProps {
  /** Section title */
  title?: string;
  /** Section subtitle */
  subtitle?: string;
  /** Limit number of categories shown */
  limit?: number;
  /** Backend categories (with real image URLs). Falls back to static list if not provided. */
  categories?: CategoryItem[];
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * CategoryCards - Grid display of product categories
 * Features image cards with hover effects
 */
export function CategoryCards({
  title = "Shop by Category",
  subtitle = "Explore our curated collections",
  limit,
  categories: backendCategories,
}: CategoryCardsProps) {
  // Merge backend categories (have real images) with static fallback
  const baseList: CategoryItem[] =
    backendCategories && backendCategories.length > 0
      ? backendCategories.map((cat) => ({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          image: cat.image || categoryImages[cat.slug] || "/placeholder-category.jpg",
        }))
      : PRODUCT_CATEGORIES.map((cat) => ({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          image: categoryImages[cat.slug] || "/placeholder-category.jpg",
        }));

  const categories = limit ? baseList.slice(0, limit) : baseList;

  return (
    <section className="py-12 md:py-16 lg:py-20">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-serif font-semibold text-foreground mb-3">
            {title}
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">{subtitle}</p>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-xl bg-secondary shadow-md transition-all duration-500 hover:shadow-2xl hover:-translate-y-2"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Category Image */}
              <Image
                src={categoryImageUrl((category as CategoryItem).image)}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />

              {/* Overlay Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />

              {/* Category Name */}
              <div className="absolute inset-x-0 bottom-0 p-4 transform transition-transform duration-300 group-hover:translate-y-0">
                <h3 className="text-lg md:text-xl font-serif font-semibold text-background group-hover:text-primary-foreground transition-colors duration-300">
                  {category.name}
                </h3>
                <span className="inline-flex items-center gap-1 text-sm text-background/80 group-hover:text-background transition-all duration-300 group-hover:gap-2">
                  Shop Now
                  <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// FEATURED CATEGORIES VARIANT
// ============================================================================

/**
 * FeaturedCategories - Larger grid with featured categories
 * First two items span full width
 */
export function FeaturedCategories({ categories: backendCategories }: { categories?: CategoryItem[] }) {
  const baseList: CategoryItem[] =
    backendCategories && backendCategories.length > 0
      ? backendCategories.map((cat) => ({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          image: cat.image || categoryImages[cat.slug] || "/placeholder-category.jpg",
        }))
      : PRODUCT_CATEGORIES.map((cat) => ({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          image: categoryImages[cat.slug] || "/placeholder-category.jpg",
        }));

  const featured = baseList.slice(0, 6);

  return (
    <section className="py-12 md:py-16 lg:py-20 bg-secondary/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-serif font-semibold text-foreground mb-3">
            Featured Collections
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Handpicked selections for every occasion
          </p>
        </div>

        {/* Featured Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {/* Large Featured Items */}
          {featured.slice(0, 2).map((category, index) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className={`group relative aspect-[3/4] md:aspect-[4/5] overflow-hidden rounded-lg bg-secondary ${
                index === 0 ? "md:col-span-2 md:row-span-2" : "md:col-span-2"
              }`}
            >
              <Image
                src={categoryImageUrl(category.image)}
                alt={category.name}
                fill
                sizes={index === 0 ? "(max-width: 768px) 50vw, 50vw" : "(max-width: 768px) 50vw, 25vw"}
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 md:p-6">
                <span className="text-xs uppercase tracking-wider text-primary mb-1 block">
                  Collection
                </span>
                <h3 className="text-xl md:text-2xl font-serif font-semibold text-foreground">
                  {category.name}
                </h3>
              </div>
            </Link>
          ))}

          {/* Smaller Items */}
          {featured.slice(2).map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="group relative aspect-square overflow-hidden rounded-lg bg-secondary"
            >
              <Image
                src={categoryImageUrl(category.image)}
                alt={category.name}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3 md:p-4">
                <h3 className="text-base md:text-lg font-serif font-medium text-foreground">
                  {category.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
