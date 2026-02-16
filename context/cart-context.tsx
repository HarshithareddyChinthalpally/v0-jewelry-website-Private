/**
 * Shopping Cart Context Provider
 * - Guest users: localStorage only
 * - Authenticated users: optimistic local updates + backend sync
 * - On login: merges localStorage items to backend, then uses backend as source of truth
 */

"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/auth-context";
import { cartApi } from "@/lib/api";
import { logger } from "@/lib/logger";

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface SimpleCartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

interface AddToCartData {
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

interface CartContextType {
  items: SimpleCartItem[];
  itemCount: number;
  isLoading: boolean;
  addToCart: (data: AddToCartData) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  subtotal: number;
  shipping: number;
  total: number;
}

// ============================================================================
// CONTEXT CREATION
// ============================================================================

const CartContext = createContext<CartContextType | undefined>(undefined);

// ============================================================================
// LOCAL STORAGE HELPERS
// ============================================================================

const CART_KEY = "vivojewels_cart";
const FREE_SHIPPING_THRESHOLD = 999;
const SHIPPING_COST = 99;

function getStoredCart(): SimpleCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(CART_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveCart(items: SimpleCartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    console.error("Failed to save cart");
  }
}

/** Convert backend cart response items to our local SimpleCartItem format */
function backendItemsToLocal(backendItems: Array<{
  id: string;
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}>): SimpleCartItem[] {
  return backendItems.map((item) => ({
    id: item.id,
    productId: item.productId,
    name: item.name,
    price: item.price,
    originalPrice: item.originalPrice || undefined,
    image: item.image,
    quantity: item.quantity,
    selectedColor: item.selectedColor || undefined,
    selectedSize: item.selectedSize || undefined,
  }));
}

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<SimpleCartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const prevAuthRef = useRef<boolean>(false);
  const hasSyncedRef = useRef<boolean>(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    setItems(getStoredCart());
    setMounted(true);
  }, []);

  // Save cart whenever items change (after initial mount)
  useEffect(() => {
    if (mounted) {
      saveCart(items);
    }
  }, [items, mounted]);

  // Sync cart on auth state change (login detected)
  useEffect(() => {
    if (authLoading || !mounted) return;

    const wasAuthenticated = prevAuthRef.current;
    prevAuthRef.current = isAuthenticated;

    // Login detected: was not authenticated, now is
    if (!wasAuthenticated && isAuthenticated && !hasSyncedRef.current) {
      hasSyncedRef.current = true;
      syncCartOnLogin();
    }

    // Logout detected: reset sync flag so next login re-syncs
    if (wasAuthenticated && !isAuthenticated) {
      hasSyncedRef.current = false;
    }
  }, [isAuthenticated, authLoading, mounted]);

  /** Merge localStorage items to backend and fetch authoritative cart */
  const syncCartOnLogin = async () => {
    logger.info("CART", "Syncing cart on login...");
    try {
      const localItems = getStoredCart();

      // If there are local items, merge them to backend
      if (localItems.length > 0) {
        const mergeItems = localItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          selectedColor: item.selectedColor,
          selectedSize: item.selectedSize,
        }));

        const mergeResponse = await cartApi.mergeCart(mergeItems);
        if (mergeResponse.success && mergeResponse.data?.cart?.items) {
          const backendItems = backendItemsToLocal(mergeResponse.data.cart.items);
          setItems(backendItems);
          logger.info("CART", `Merged ${localItems.length} local items, backend has ${backendItems.length} items`);
          return;
        }
      }

      // No local items or merge didn't return items — just fetch backend cart
      const response = await cartApi.getCart();
      if (response.success && response.data?.cart?.items) {
        const backendItems = backendItemsToLocal(response.data.cart.items);
        setItems(backendItems);
        logger.info("CART", `Loaded ${backendItems.length} items from backend`);
      }
    } catch (error) {
      logger.error("CART", "Failed to sync cart on login", error);
      // Keep localStorage items as fallback
    }
  };

  // Calculate totals
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : (subtotal > 0 ? SHIPPING_COST : 0);
  const total = subtotal + shipping;

  // Add item to cart
  const addToCart = useCallback(async (data: AddToCartData): Promise<void> => {
    setIsLoading(true);
    try {
      // Optimistic local update
      setItems((prev) => {
        const existingIndex = prev.findIndex(
          (item) =>
            item.productId === data.productId &&
            item.selectedColor === data.selectedColor &&
            item.selectedSize === data.selectedSize
        );

        if (existingIndex >= 0) {
          const newItems = [...prev];
          newItems[existingIndex].quantity += data.quantity;
          return newItems;
        }

        return [
          ...prev,
          {
            id: `cart-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
            productId: data.productId,
            name: data.name,
            price: data.price,
            originalPrice: data.originalPrice,
            image: data.image,
            quantity: data.quantity,
            selectedColor: data.selectedColor,
            selectedSize: data.selectedSize,
          },
        ];
      });

      // Sync to backend if authenticated
      if (isAuthenticated) {
        try {
          const response = await cartApi.addToCart({
            productId: data.productId,
            name: data.name,
            price: data.price,
            originalPrice: data.originalPrice,
            image: data.image,
            quantity: data.quantity,
            selectedColor: data.selectedColor,
            selectedSize: data.selectedSize,
          });
          // Update local state with backend response (gets proper UUIDs)
          if (response.success && response.data?.cart?.items) {
            setItems(backendItemsToLocal(response.data.cart.items));
          }
        } catch (error) {
          logger.error("CART", "Backend add failed, keeping local state", error);
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  // Update item quantity
  const updateQuantity = useCallback(async (itemId: string, quantity: number): Promise<void> => {
    setIsLoading(true);
    try {
      // Optimistic local update
      if (quantity < 1) {
        setItems((prev) => prev.filter((item) => item.id !== itemId));
      } else {
        setItems((prev) =>
          prev.map((item) => (item.id === itemId ? { ...item, quantity } : item))
        );
      }

      // Sync to backend if authenticated
      if (isAuthenticated) {
        try {
          if (quantity < 1) {
            const response = await cartApi.removeFromCart(itemId);
            if (response.success && response.data?.cart?.items) {
              setItems(backendItemsToLocal(response.data.cart.items));
            }
          } else {
            const response = await cartApi.updateCartItem({ itemId, quantity });
            if (response.success && response.data?.cart?.items) {
              setItems(backendItemsToLocal(response.data.cart.items));
            }
          }
        } catch (error) {
          logger.error("CART", "Backend update failed, keeping local state", error);
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  // Remove item from cart
  const removeItem = useCallback(async (itemId: string): Promise<void> => {
    setIsLoading(true);
    try {
      // Optimistic local update
      setItems((prev) => prev.filter((item) => item.id !== itemId));

      // Sync to backend if authenticated
      if (isAuthenticated) {
        try {
          const response = await cartApi.removeFromCart(itemId);
          if (response.success && response.data?.cart?.items) {
            setItems(backendItemsToLocal(response.data.cart.items));
          }
        } catch (error) {
          logger.error("CART", "Backend remove failed, keeping local state", error);
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  // Clear cart
  const clearCart = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      setItems([]);

      if (isAuthenticated) {
        try {
          await cartApi.clearCart();
        } catch (error) {
          logger.error("CART", "Backend clear failed", error);
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const value: CartContextType = {
    items,
    itemCount,
    isLoading,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    shipping,
    total,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// ============================================================================
// CUSTOM HOOK
// ============================================================================

export function useCart(): CartContextType {
  const context = useContext(CartContext);

  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return context;
}
