"use client";

/**
 * Wishlist Page
 * Displays user's saved/wishlist items
 */

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart } from "lucide-react";
import { ProductGrid } from "@/components/product/product-grid";
import { useWishlist } from "@/context/wishlist-context";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function WishlistPage() {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { wishlistIds } = useWishlist();

  // Fetch full product data on mount and whenever wishlist size changes
  useEffect(() => {
    api.wishlist
      .getAll()
      .then((data) => setAllProducts(data))
      .catch((error) => console.error("Failed to fetch wishlist:", error))
      .finally(() => setLoading(false));
  }, [wishlistIds.size]); // re-fetch when items are added so new products appear immediately

  // Filter by current wishlistIds so removing a heart instantly hides the card
  const wishlist = useMemo(
    () => allProducts.filter((p) => wishlistIds.has(p.id)),
    [allProducts, wishlistIds]
  );

  // Loading state
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  // Empty state
  if (wishlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-6 rounded-full bg-muted p-6">
          <Heart className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="font-serif text-xl font-semibold text-foreground">
          Your wishlist is empty
        </h2>
        <p className="mt-2 max-w-md text-muted-foreground">
          Save your favorite items to your wishlist and shop them later!
        </p>
        <Button asChild className="mt-6">
          <Link href="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-muted-foreground">
          {wishlist.length} {wishlist.length === 1 ? "item" : "items"} saved
        </p>
      </div>
      <ProductGrid products={wishlist} columns={3} />
    </div>
  );
}
