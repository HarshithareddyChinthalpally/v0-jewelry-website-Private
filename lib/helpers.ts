/**
 * Utility Helper Functions
 * Contains commonly used helper functions throughout the application
 */

import { CURRENCY } from "./constants";

// ============================================================================
// PRICE FORMATTING
// ============================================================================

/**
 * Format a number as Indian Rupee currency
 * @param amount - The amount to format
 * @returns Formatted currency string (e.g., "₹1,999")
 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat(CURRENCY.locale, {
    style: "currency",
    currency: CURRENCY.code,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Calculate discount percentage between original and discounted price
 * @param originalPrice - Original price
 * @param discountedPrice - Discounted price
 * @returns Discount percentage as integer
 */
export function calculateDiscount(originalPrice: number, discountedPrice: number): number {
  if (originalPrice <= 0 || discountedPrice >= originalPrice) return 0;
  return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
}

/** Alias for calculateDiscount - used in product components */
export const getDiscountPercentage = calculateDiscount;

// ============================================================================
// DATE FORMATTING
// ============================================================================

/**
 * Format a date string to readable format
 * @param dateString - ISO date string
 * @returns Formatted date (e.g., "15 Jan 2024")
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Format a date with time
 * @param dateString - ISO date string
 * @returns Formatted date and time (e.g., "15 Jan 2024, 2:30 PM")
 */
export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Get relative time string (e.g., "2 days ago")
 * @param dateString - ISO date string
 * @returns Relative time string
 */
export function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  // Less than a minute
  if (diffInSeconds < 60) return "Just now";
  // Less than an hour
  if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  }
  // Less than a day
  if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  }
  // Less than a week
  if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  }
  // Default to formatted date
  return formatDate(dateString);
}

// ============================================================================
// STRING UTILITIES
// ============================================================================

/**
 * Truncate text to specified length with ellipsis
 * @param text - Text to truncate
 * @param maxLength - Maximum length before truncation
 * @returns Truncated text with ellipsis if needed
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "...";
}

/**
 * Convert string to slug format
 * @param text - Text to convert
 * @returns URL-friendly slug
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Capitalize first letter of each word
 * @param text - Text to capitalize
 * @returns Capitalized text
 */
export function capitalizeWords(text: string): string {
  return text.replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Generate initials from a name
 * @param name - Full name
 * @returns Initials (e.g., "JD" for "John Doe")
 */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// ============================================================================
// VALIDATION UTILITIES
// ============================================================================

/**
 * Validate email format
 * @param email - Email to validate
 * @returns True if valid email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate Indian phone number format
 * @param phone - Phone number to validate
 * @returns True if valid Indian phone number
 */
export function isValidPhone(phone: string): boolean {
  // Accepts formats: 9876543210, +919876543210, 91-9876543210
  const phoneRegex = /^(\+91|91)?[-\s]?[6-9]\d{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ""));
}

/**
 * Validate Indian PIN code
 * @param pinCode - PIN code to validate
 * @returns True if valid 6-digit PIN code
 */
export function isValidPinCode(pinCode: string): boolean {
  const pinRegex = /^[1-9][0-9]{5}$/;
  return pinRegex.test(pinCode);
}

/**
 * Validate password strength
 * @param password - Password to validate
 * @returns Object with isValid and message
 */
export function validatePassword(password: string): { isValid: boolean; message: string } {
  if (password.length < 8) {
    return { isValid: false, message: "Password must be at least 8 characters" };
  }
  if (!/[A-Z]/.test(password)) {
    return { isValid: false, message: "Password must contain at least one uppercase letter" };
  }
  if (!/[a-z]/.test(password)) {
    return { isValid: false, message: "Password must contain at least one lowercase letter" };
  }
  if (!/[0-9]/.test(password)) {
    return { isValid: false, message: "Password must contain at least one number" };
  }
  return { isValid: true, message: "Password is strong" };
}

// ============================================================================
// ARRAY UTILITIES
// ============================================================================

/**
 * Chunk an array into smaller arrays of specified size
 * @param array - Array to chunk
 * @param size - Size of each chunk
 * @returns Array of chunks
 */
export function chunkArray<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * Remove duplicates from array based on a key
 * @param array - Array to deduplicate
 * @param key - Key to compare for uniqueness
 * @returns Deduplicated array
 */
export function uniqueBy<T>(array: T[], key: keyof T): T[] {
  const seen = new Set();
  return array.filter((item) => {
    const value = item[key];
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

// ============================================================================
// IMAGE UTILITIES
// ============================================================================

/**
 * Get Cloudinary optimized image URL
 * @param url - Original Cloudinary URL
 * @param width - Desired width
 * @param quality - Image quality (1-100)
 * @returns Optimized Cloudinary URL
 */
export function getOptimizedImageUrl(url: string, width: number = 400, quality: number = 80): string {
  if (!url || !url.includes("cloudinary")) return url;
  // Insert transformation parameters into Cloudinary URL
  return url.replace("/upload/", `/upload/w_${width},q_${quality},f_auto/`);
}

/**
 * Get placeholder image URL for loading states
 * @param width - Image width
 * @param height - Image height
 * @returns Placeholder image URL
 */
export function getPlaceholderImage(width: number = 400, height: number = 400): string {
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'%3E%3Crect fill='%23f3f4f6' width='100%25' height='100%25'/%3E%3C/svg%3E`;
}

// ============================================================================
// LOCAL STORAGE UTILITIES (for non-sensitive data only)
// ============================================================================

/**
 * Safely get item from localStorage
 * @param key - Storage key
 * @returns Parsed value or null
 */
export function getFromStorage<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
}

/**
 * Safely set item in localStorage
 * @param key - Storage key
 * @param value - Value to store
 */
export function setToStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.error("Error saving to localStorage");
  }
}

/**
 * Remove item from localStorage
 * @param key - Storage key
 */
export function removeFromStorage(key: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(key);
  } catch {
    console.error("Error removing from localStorage");
  }
}

// ============================================================================
// DEBOUNCE AND THROTTLE
// ============================================================================

/**
 * Debounce function execution
 * @param func - Function to debounce
 * @param wait - Wait time in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), wait);
  };
}

/**
 * Throttle function execution
 * @param func - Function to throttle
 * @param limit - Time limit in milliseconds
 * @returns Throttled function
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// ============================================================================
// ORDER UTILITIES
// ============================================================================

/**
 * Generate order number
 * @returns Unique order number
 */
export function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `VJ${timestamp}${random}`;
}

/**
 * Calculate order totals
 * @param subtotal - Order subtotal
 * @param shippingRate - Shipping rate (default 0 for free shipping over threshold)
 * @param taxRate - Tax rate as decimal (e.g., 0.18 for 18%)
 * @param discount - Discount amount
 * @returns Object with shipping, tax, and total
 */
export function calculateOrderTotals(
  subtotal: number,
  shippingRate: number = 99,
  taxRate: number = 0.03,
  discount: number = 0
): { shipping: number; tax: number; total: number } {
  // Free shipping for orders above ₹999
  const shipping = subtotal >= 999 ? 0 : shippingRate;
  const taxableAmount = subtotal - discount;
  const tax = Math.round(taxableAmount * taxRate);
  const total = taxableAmount + shipping + tax;
  return { shipping, tax, total };
}
