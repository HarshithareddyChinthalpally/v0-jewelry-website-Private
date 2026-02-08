/**
 * Shopping Cart Context Provider
 * Manages cart state using localStorage for guest users
 * Simple, standalone implementation without auth dependency
 */

"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

/** Simplified cart item for localStorage */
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

/** Add to cart request */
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

/** Shape of the cart context */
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

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<SimpleCartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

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

  // Calculate totals
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = subtotal + shipping;

  // Add item to cart
  const addToCart = useCallback(async (data: AddToCartData): Promise<void> => {
    setIsLoading(true);
    try {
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
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update item quantity
  const updateQuantity = useCallback(async (itemId: string, quantity: number): Promise<void> => {
    setIsLoading(true);
    try {
      if (quantity < 1) {
        setItems((prev) => prev.filter((item) => item.id !== itemId));
      } else {
        setItems((prev) =>
          prev.map((item) => (item.id === itemId ? { ...item, quantity } : item))
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Remove item from cart
  const removeItem = useCallback(async (itemId: string): Promise<void> => {
    setIsLoading(true);
    try {
      setItems((prev) => prev.filter((item) => item.id !== itemId));
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Clear cart
  const clearCart = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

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
