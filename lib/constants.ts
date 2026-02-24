/**
 * Application Constants
 * Contains all static configuration values and brand information
 * Brand name and logo can be easily changed from this single file
 */

// ============================================================================
// BRAND CONFIGURATION
// Change these values to update brand across the entire application
// ============================================================================

/** Brand name displayed throughout the website */
export const BRAND_NAME = "VivoJewels";

/** Brand tagline for marketing purposes */
export const BRAND_TAGLINE = "Elegance Redefined";

/** Brand description for SEO and about sections */
export const BRAND_DESCRIPTION = "Discover exquisite handcrafted jewelry designed for the modern Indian woman. From traditional pieces to contemporary designs, find your perfect accessory.";

/** Logo paths - update these when changing brand logo */
export const LOGO = {
  light: "/logo-light.svg",
  dark: "/logo-dark.svg",
  icon: "/logo-icon.svg",
} as const;

// ============================================================================
// API CONFIGURATION
// ============================================================================

/** Base URL for the FastAPI backend - loaded from environment variables */
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1";

/** API endpoints for all backend communication */
export const API_ENDPOINTS = {
  // Authentication endpoints
  auth: {
    register: "/auth/register",
    login: "/auth/login",
    verifyOtp: "/auth/verify-otp",
    resendOtp: "/auth/resend-otp",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
    changePassword: "/auth/change-password",
    logout: "/auth/logout",
    me: "/auth/me",
  },
  // Product endpoints
  products: {
    list: "/products",
    detail: (id: string) => `/products/${id}`,
    search: "/products/search",
    featured: "/products/featured",
    categories: "/products/categories",
  },
  // Cart endpoints
  cart: {
    get: "/cart",
    add: "/cart/add",
    update: "/cart/update",
    remove: (itemId: string) => `/cart/${itemId}`,
    clear: "/cart",
    merge: "/cart/merge",
  },
  // Order endpoints
  orders: {
    list: "/orders",
    detail: (id: string) => `/orders/${id}`,
    create: "/orders",
    cancel: (id: string) => `/orders/${id}/cancel`,
  },
  // Payment endpoints
  payments: {
    createOrder: "/payments/create-order",
    verify: "/payments/verify",
    webhook: "/payments/webhook",
    status: (orderId: string) => `/payments/orders/${orderId}/status`,
  },
  // User endpoints
  users: {
    profile: "/users/profile",
    updateProfile: "/users/profile",
    addresses: "/users/addresses",
    addAddress: "/users/addresses",
    updateAddress: (id: string) => `/users/addresses/${id}`,
    deleteAddress: (id: string) => `/users/addresses/${id}`,
    wishlist: "/users/wishlist",
    addToWishlist: "/users/wishlist/add",
    removeFromWishlist: "/users/wishlist/remove",
    changePassword: "/auth/change-password",
  },
  // Admin endpoints
  admin: {
    dashboard: "/admin/dashboard",
    products: {
      list: "/admin/products",
      create: "/admin/products",
      update: (id: string) => `/admin/products/${id}`,
      delete: (id: string) => `/admin/products/${id}`,
      lowStock: "/admin/products/low-stock",
      uploadImages: (id: string) => `/admin/products/${id}/images`,
      uploadVideo: (id: string) => `/admin/products/${id}/video`,
    },
    orders: {
      list: "/admin/orders",
      detail: (id: string) => `/admin/orders/${id}`,
      updateStatus: (id: string) => `/admin/orders/${id}/status`,
      addTracking: (id: string) => `/admin/orders/${id}/tracking`,
    },
    users: {
      list: "/admin/customers",
      detail: (id: string) => `/admin/customers/${id}`,
      update: (id: string) => `/admin/customers/${id}`,
    },
    categories: {
      list: "/admin/categories",
      create: "/admin/categories",
      update: (id: string) => `/admin/categories/${id}`,
      delete: (id: string) => `/admin/categories/${id}`,
    },
    settings: "/admin/settings",
  },
} as const;

// ============================================================================
// PRODUCT CATEGORIES
// ============================================================================

/** Main product categories for navigation and filtering */
export const PRODUCT_CATEGORIES = [
  { id: "earrings", name: "Earrings", slug: "earrings", description: "Stunning earrings for every occasion" },
  { id: "necklaces", name: "Necklaces", slug: "necklaces", description: "Elegant necklaces to complement your style" },
  { id: "bangles", name: "Bangles", slug: "bangles", description: "Traditional and modern bangles" },
  { id: "bracelets", name: "Bracelets", slug: "bracelets", description: "Beautiful bracelets for every wrist" },
  { id: "rings", name: "Rings", slug: "rings", description: "Exquisite rings for special moments" },
  { id: "anklets", name: "Anklets", slug: "anklets", description: "Delicate anklets for graceful steps" },
  { id: "hair-accessories", name: "Hair Accessories", slug: "hair-accessories", description: "Stunning hair accessories" },
  { id: "combo-sets", name: "Combo Sets", slug: "combo-sets", description: "Complete jewelry sets" },
] as const;

/** Alias for PRODUCT_CATEGORIES - used in filtering components */
export const CATEGORIES = PRODUCT_CATEGORIES;

// ============================================================================
// FILTER OPTIONS
// ============================================================================

/** Material options for product filtering */
export const MATERIAL_OPTIONS = [
  "Gold Plated",
  "Silver",
  "Sterling Silver",
  "Brass",
  "Copper",
  "Oxidized",
  "Kundan",
  "Meenakari",
  "Temple",
  "Antique",
] as const;

/** Materials with id/name structure for admin forms */
export const MATERIALS = [
  { id: "gold-plated", name: "Gold Plated" },
  { id: "silver", name: "Silver" },
  { id: "sterling-silver", name: "Sterling Silver" },
  { id: "brass", name: "Brass" },
  { id: "copper", name: "Copper" },
  { id: "oxidized", name: "Oxidized" },
  { id: "kundan", name: "Kundan" },
  { id: "meenakari", name: "Meenakari" },
  { id: "temple", name: "Temple" },
  { id: "antique", name: "Antique" },
] as const;

/** Color options for product filtering */
export const COLOR_OPTIONS = [
  "Gold",
  "Silver",
  "Rose Gold",
  "Black",
  "White",
  "Multi-color",
  "Green",
  "Red",
  "Blue",
  "Pink",
] as const;

/** Colors with id/name/hex structure for admin forms */
export const COLORS = [
  { id: "gold", name: "Gold", hex: "#D4AF37" },
  { id: "silver", name: "Silver", hex: "#C0C0C0" },
  { id: "rose-gold", name: "Rose Gold", hex: "#B76E79" },
  { id: "black", name: "Black", hex: "#000000" },
  { id: "white", name: "White", hex: "#FFFFFF" },
  { id: "multi-color", name: "Multi-color", hex: "linear-gradient(90deg, #ff0000, #00ff00, #0000ff)" },
  { id: "green", name: "Green", hex: "#228B22" },
  { id: "red", name: "Red", hex: "#DC143C" },
  { id: "blue", name: "Blue", hex: "#4169E1" },
  { id: "pink", name: "Pink", hex: "#FF69B4" },
] as const;

/** Occasion options for product filtering */
export const OCCASION_OPTIONS = [
  "Wedding",
  "Party",
  "Casual",
  "Office",
  "Festival",
  "Traditional",
  "Everyday",
  "Bridal",
] as const;

/** Occasions with id/name structure for admin forms */
export const OCCASIONS = [
  { id: "wedding", name: "Wedding" },
  { id: "party", name: "Party" },
  { id: "casual", name: "Casual" },
  { id: "office", name: "Office" },
  { id: "festival", name: "Festival" },
  { id: "traditional", name: "Traditional" },
  { id: "everyday", name: "Everyday" },
  { id: "bridal", name: "Bridal" },
] as const;

/** Price range options for filtering */
export const PRICE_RANGES = [
  { label: "Under ₹500", min: 0, max: 500 },
  { label: "₹500 - ₹1,000", min: 500, max: 1000 },
  { label: "₹1,000 - ₹2,000", min: 1000, max: 2000 },
  { label: "₹2,000 - ₹5,000", min: 2000, max: 5000 },
  { label: "Above ₹5,000", min: 5000, max: Infinity },
] as const;

/** Sort options for product listing */
export const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price-low-high", label: "Price: Low to High" },
  { value: "price-high-low", label: "Price: High to Low" },
  { value: "popularity", label: "Popularity" },
  { value: "rating", label: "Highest Rated" },
] as const;

// ============================================================================
// ORDER STATUS
// ============================================================================

/** Possible order statuses for tracking */
export const ORDER_STATUS = {
  pending: { label: "Pending", color: "yellow" },
  confirmed: { label: "Confirmed", color: "blue" },
  processing: { label: "Processing", color: "blue" },
  shipped: { label: "Shipped", color: "purple" },
  delivered: { label: "Delivered", color: "green" },
  cancelled: { label: "Cancelled", color: "red" },
  returned: { label: "Returned", color: "gray" },
} as const;

// ============================================================================
// PAYMENT METHODS (Razorpay Supported - No COD)
// ============================================================================

/** Available payment methods for checkout via Razorpay */
export const PAYMENT_METHODS = [
  { id: "upi", name: "UPI", description: "Google Pay, PhonePe, Paytm, any UPI app", recommended: true },
  { id: "card", name: "Credit/Debit Card", description: "Visa, Mastercard, RuPay, Amex", recommended: false },
  { id: "netbanking", name: "Net Banking", description: "All major Indian banks", recommended: false },
  { id: "wallet", name: "Wallets", description: "Paytm, PhonePe, Amazon Pay", recommended: false },
] as const;

// ============================================================================
// RAZORPAY CONFIGURATION
// ============================================================================

/** 
 * Razorpay brand config (static values only).
 * Key ID is fetched from server action at runtime - see /app/actions/razorpay.ts
 */
export const RAZORPAY_CONFIG = {
  currency: "INR",
  brandName: "VivoJewels",
  brandColor: "#8B5A2B",
  description: "Premium Handcrafted Jewelry",
} as const;

// ============================================================================
// PRODUCT BADGES
// ============================================================================

/** Badge types displayed on product cards */
export const PRODUCT_BADGES = {
  new: { label: "New", className: "bg-emerald-500 text-white" },
  bestseller: { label: "Bestseller", className: "bg-amber-500 text-white" },
  trending: { label: "Trending", className: "bg-rose-500 text-white" },
  limited: { label: "Limited", className: "bg-purple-500 text-white" },
} as const;

// ============================================================================
// INDIAN STATES
// ============================================================================

/** List of Indian states for address selection */
export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Puducherry", "Chandigarh",
] as const;

// ============================================================================
// CLOUDINARY CONFIGURATION
// ============================================================================

/** Cloudinary configuration for image handling */
export const CLOUDINARY_CONFIG = {
  cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "",
  uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "",
} as const;

// ============================================================================
// PAGINATION
// ============================================================================

/** Default pagination settings */
export const PAGINATION = {
  defaultPageSize: 12,
  pageSizeOptions: [12, 24, 36, 48],
} as const;

// ============================================================================
// CURRENCY
// ============================================================================

/** Currency configuration for price display */
export const CURRENCY = {
  code: "INR",
  symbol: "₹",
  locale: "en-IN",
} as const;
