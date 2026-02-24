/**
 * Product Card Component
 * Displays product information in a card format for grids and sliders
 * Features image, price, badge, and wishlist functionality
 */

"use client";

import React from "react"

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { useWishlist } from "@/context/wishlist-context";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { formatPrice, calculateDiscount } from "@/lib/helpers";
import { PRODUCT_BADGES } from "@/lib/constants";
import type { Product } from "@/lib/types";
import { Heart, ShoppingBag, Loader2 } from "lucide-react";

// ============================================================================
// COMPONENT PROPS
// ============================================================================

interface ProductCardProps {
  /** Product data to display */
  product: Product;
  /** Optional className for custom styling */
  className?: string;
  /** Show quick add to cart button */
  showQuickAdd?: boolean;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * ProductCard - Displays a single product in card format
 * Used in product grids, sliders, and related products sections
 */
export function ProductCard({ product, className = "", showQuickAdd = true }: ProductCardProps) {
  // State for interactions
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Hooks
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const { isWishlisted: checkIsWishlisted, addToWishlist: ctxAdd, removeFromWishlist: ctxRemove } = useWishlist();

  const isWishlisted = checkIsWishlisted(product.id);

  // Calculate discount percentage
  const discountPercent = product.discountedPrice
    ? calculateDiscount(product.price, product.discountedPrice)
    : 0;

  // --------------------------------------------------------------------------
  // HANDLERS
  // --------------------------------------------------------------------------

  /**
   * Handle wishlist toggle
   */
  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast({ title: "Please login", description: "Login to save items to your wishlist" });
      return;
    }

    if (wishlistLoading) return;
    setWishlistLoading(true);

    const wasWishlisted = isWishlisted;
    try {
      if (wasWishlisted) {
        await ctxRemove(product.id);
      } else {
        await ctxAdd(product.id);
      }
      toast({
        title: wasWishlisted ? "Removed from Wishlist" : "Added to Wishlist",
        description: product.name,
      });
    } catch {
      toast({ title: "Error", description: "Failed to update wishlist", variant: "destructive" });
    } finally {
      setWishlistLoading(false);
    }
  };

  /**
   * Handle quick add to cart
   */
  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Check stock
    if (product.stock < 1) {
      toast({
        variant: "destructive",
        title: "Out of Stock",
        description: "This item is currently unavailable.",
      });
      return;
    }

    setIsAddingToCart(true);
    try {
      await addToCart({
        productId: product.id,
        name: product.name,
        price: product.discountedPrice ?? product.price,
        originalPrice: product.price,
        image: product.images[0] || "/placeholder-product.jpg",
        quantity: 1,
      });
      toast({
        title: "Added to Cart",
        description: product.name,
      });
    } catch {
      toast({
        variant: "destructive",
        title: "Failed to Add",
        description: "Please try again.",
      });
    } finally {
      setIsAddingToCart(false);
    }
  };

  // --------------------------------------------------------------------------
  // RENDER
  // --------------------------------------------------------------------------

  return (
    <article className={`group relative ${className}`}>
      {/* Product Image Container */}
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden rounded-xl bg-secondary/50 shadow-sm transition-all duration-500 group-hover:shadow-xl group-hover:-translate-y-1">
          {/* Product Image */}
          <Image
            src={imageError || !product.images[0] ? "/placeholder-product.jpg" : product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            onError={() => setImageError(true)}
          />

          {/* Badge */}
          {product.badge && PRODUCT_BADGES[product.badge] && (
            <span
              className={`absolute top-3 left-3 px-2.5 py-1 text-xs font-semibold rounded-full shadow-sm transition-transform duration-300 group-hover:scale-105 ${
                PRODUCT_BADGES[product.badge].className
              }`}
            >
              {PRODUCT_BADGES[product.badge].label}
            </span>
          )}

          {/* Discount Badge */}
          {discountPercent > 0 && !product.badge && (
            <span className="absolute top-3 left-3 px-2.5 py-1 text-xs font-semibold rounded-full bg-destructive text-white shadow-sm">
              -{discountPercent}%
            </span>
          )}

          {/* Out of Stock Overlay */}
          {product.stock < 1 && (
            <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex items-center justify-center">
              <span className="text-sm font-medium text-muted-foreground px-4 py-2 bg-secondary rounded-full">Out of Stock</span>
            </div>
          )}

          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Hover Actions */}
          <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out">
            {showQuickAdd && product.stock > 0 && (
              <Button
                onClick={handleQuickAdd}
                disabled={isAddingToCart}
                className="w-full shadow-lg backdrop-blur-sm active:scale-95 transition-transform"
                size="sm"
              >
                {isAddingToCart ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    Quick Add
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </Link>

      {/* Wishlist Button */}
      <button
        onClick={handleWishlistToggle}
        disabled={wishlistLoading}
        className={`absolute top-3 right-3 z-10 p-2.5 rounded-full shadow-md transition-all duration-300 active:scale-90 ${
          isWishlisted
            ? "bg-destructive/10 hover:bg-destructive/20"
            : "bg-background/90 backdrop-blur-sm hover:bg-background hover:shadow-lg"
        }`}
        aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
      >
        {wishlistLoading ? (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        ) : (
          <Heart
            className={`h-4 w-4 transition-all duration-300 ${
              isWishlisted
                ? "fill-destructive text-destructive scale-110"
                : "text-foreground group-hover:text-destructive"
            }`}
          />
        )}
      </button>

      {/* Product Info */}
      <div className="mt-4 space-y-1.5">
        {/* Category */}
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
          {product.categoryName}
        </p>

        {/* Product Name */}
        <Link href={`/products/${product.slug}`}>
          <h3 className="text-sm font-medium text-foreground line-clamp-2 transition-colors duration-300 group-hover:text-primary">
            {product.name}
          </h3>
        </Link>

        {/* Price */}
        <div className="flex items-center gap-2 pt-1">
          {product.discountedPrice ? (
            <>
              <span className="text-lg font-bold text-foreground">
                {formatPrice(product.discountedPrice)}
              </span>
              <span className="text-sm text-muted-foreground line-through decoration-destructive/50">
                {formatPrice(product.price)}
              </span>
            </>
          ) : (
            <span className="text-lg font-bold text-foreground">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        {/* Rating */}
        {product.reviewsCount > 0 && (
          <div className="flex items-center gap-1.5 pt-0.5">
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg
                  key={star}
                  className={`h-3.5 w-3.5 transition-colors ${
                    star <= Math.round(product.rating)
                      ? "text-amber-400 fill-amber-400"
                      : "text-muted-foreground/20 fill-muted-foreground/20"
                  }`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              ({product.reviewsCount})
            </span>
          </div>
        )}
      </div>
    </article>
  );
}

// ============================================================================
// SKELETON COMPONENT
// ============================================================================

/**
 * ProductCardSkeleton - Loading placeholder for product cards
 */
export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      {/* Image skeleton */}
      <div className="aspect-square rounded-lg bg-secondary" />
      {/* Content skeleton */}
      <div className="mt-3 space-y-2">
        <div className="h-3 w-16 bg-secondary rounded" />
        <div className="h-4 w-full bg-secondary rounded" />
        <div className="h-4 w-2/3 bg-secondary rounded" />
        <div className="h-5 w-20 bg-secondary rounded" />
      </div>
    </div>
  );
}
