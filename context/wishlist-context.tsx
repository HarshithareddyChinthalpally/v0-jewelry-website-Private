"use client";

/**
 * Wishlist Context Provider
 * - Loads wishlist product IDs when user logs in
 * - Provides isWishlisted(id) for instant heart-button state on any page
 * - Optimistic add/remove with rollback on failure
 */

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/auth-context";
import { api } from "@/lib/api";

// ============================================================================
// TYPES
// ============================================================================

interface WishlistContextType {
  /** Set of product IDs currently in the wishlist */
  wishlistIds: Set<string>;
  /** True if initial wishlist load is in progress */
  loading: boolean;
  /** Check if a product is in the wishlist */
  isWishlisted: (productId: string) => boolean;
  /** Add a product — optimistic, reverts on API failure */
  addToWishlist: (productId: string) => Promise<void>;
  /** Remove a product — optimistic, reverts on API failure */
  removeFromWishlist: (productId: string) => Promise<void>;
}

// ============================================================================
// CONTEXT
// ============================================================================

const WishlistContext = createContext<WishlistContextType>({
  wishlistIds: new Set(),
  loading: false,
  isWishlisted: () => false,
  addToWishlist: async () => {},
  removeFromWishlist: async () => {},
});

// ============================================================================
// PROVIDER
// ============================================================================

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  // Load wishlist IDs whenever user changes (login / logout)
  useEffect(() => {
    if (!user) {
      setWishlistIds(new Set());
      return;
    }

    setLoading(true);
    api.wishlist
      .getAll()
      .then((products) => {
        setWishlistIds(new Set(products.map((p) => p.id)));
      })
      .catch(() => {
        // Fail silently — hearts will default to empty
      })
      .finally(() => setLoading(false));
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.has(productId),
    [wishlistIds]
  );

  const addToWishlist = useCallback(async (productId: string) => {
    // Optimistic update
    setWishlistIds((prev) => new Set([...prev, productId]));
    try {
      await api.users.addToWishlist(productId);
    } catch (err) {
      // Revert on failure
      setWishlistIds((prev) => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
      throw err;
    }
  }, []);

  const removeFromWishlist = useCallback(async (productId: string) => {
    // Optimistic update
    setWishlistIds((prev) => {
      const next = new Set(prev);
      next.delete(productId);
      return next;
    });
    try {
      await api.users.removeFromWishlist(productId);
    } catch (err) {
      // Revert on failure
      setWishlistIds((prev) => new Set([...prev, productId]));
      throw err;
    }
  }, []);

  return (
    <WishlistContext.Provider
      value={{ wishlistIds, loading, isWishlisted, addToWishlist, removeFromWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

// ============================================================================
// HOOK
// ============================================================================

export function useWishlist() {
  return useContext(WishlistContext);
}
