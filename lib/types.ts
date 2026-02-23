/**
 * TypeScript Type Definitions
 * Contains all type interfaces used throughout the application
 * Organized by feature/domain for easy navigation
 */

// ============================================================================
// USER TYPES
// ============================================================================

/** User profile information */
export interface User {
  id: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  isVerified: boolean;
  isAdmin: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Address for shipping and billing */
export interface Address {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  email?: string;
  houseFlat: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// AUTHENTICATION TYPES
// ============================================================================

/** Login request payload */
export interface LoginRequest {
  emailOrPhone: string;
  password: string;
}

/** OTP verification request */
export interface VerifyOtpRequest {
  emailOrPhone: string;
  otp: string;
}

/** Forgot password request */
export interface ForgotPasswordRequest {
  emailOrPhone: string;
}

/** Reset password request */
export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

/** Authentication response from server */
export interface AuthResponse {
  user: User;
  message: string;
}

// ============================================================================
// PRODUCT TYPES
// ============================================================================

/** Product badge types */
export type ProductBadge = "new" | "bestseller" | "trending" | "limited" | null;

/** Single product item */
export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountedPrice?: number;
  images: string[];
  videoUrl?: string;
  material: string;
  color: string;
  size?: string;
  weight?: string;
  stock: number;
  categoryId: string;
  categoryName: string;
  rating: number;
  reviewsCount: number;
  badge?: ProductBadge;
  isNew?: boolean;
  isFeatured?: boolean;
  occasion?: string;
  specifications?: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

/** Product category */
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  productCount?: number;
}

/** Product listing filters */
export interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  colors?: string[];
  materials?: string[];
  occasions?: string[];
  badges?: ProductBadge[];
  inStock?: boolean;
  search?: string;
}

/** Sort options for product listing */
export type SortOption = "newest" | "price-low-high" | "price-high-low" | "popularity" | "rating";

/** Paginated product response */
export interface PaginatedProducts {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============================================================================
// CART TYPES
// ============================================================================

/** Single item in shopping cart (flat structure - no nested product) */
export interface CartItem {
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

/** Complete shopping cart */
export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  updatedAt: string;
}

/** Request to add item to cart (backend only needs product ID + variants) */
export interface AddToCartRequest {
  productId: string;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

/** Request to update cart item */
export interface UpdateCartRequest {
  itemId: string;
  quantity: number;
}

// ============================================================================
// ORDER TYPES
// ============================================================================

/** Order status options */
export type OrderStatus = 
  | "pending" 
  | "confirmed" 
  | "processing" 
  | "shipped" 
  | "delivered" 
  | "cancelled" 
  | "returned";

/** Payment method options (Razorpay supported - no COD) */
export type PaymentMethod = "upi" | "card" | "netbanking" | "wallet";

/** Payment status */
export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";

/** Single item in an order */
export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

/** Complete order details */
export interface Order {
  id: string;
  userId: string;
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: Address;
  billingAddress?: Address;
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  trackingId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

/** Request to create a new order */
export interface CreateOrderRequest {
  shippingAddressId: string;
  billingAddressId?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

// ============================================================================
// REVIEW TYPES
// ============================================================================

/** Product review */
export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  productId: string;
  rating: number;
  title?: string;
  comment: string;
  images?: string[];
  isVerifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: string;
}

/** Request to create a review */
export interface CreateReviewRequest {
  productId: string;
  rating: number;
  title?: string;
  comment: string;
  images?: string[];
}

// ============================================================================
// WISHLIST TYPES
// ============================================================================

/** Wishlist item */
export interface WishlistItem {
  id: string;
  productId: string;
  product: Product;
  addedAt: string;
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

/** Generic API response wrapper */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

/** API error response */
export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

// ============================================================================
// FORM TYPES
// ============================================================================

/** Address form data */
export interface AddressFormData {
  fullName: string;
  phone: string;
  email?: string;
  houseFlat: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
}

/** Change password form data */
export interface ChangePasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// ============================================================================
// ADMIN TYPES
// ============================================================================

/** Product form data for admin create/edit */
export interface ProductFormData {
  name: string;
  description: string;
  price: number;
  discountedPrice?: number;
  categoryId: string;
  material: string;
  color: string;
  size?: string;
  weight?: string;
  stock: number;
  badge?: ProductBadge;
  occasion?: string;
  specifications?: Record<string, string>;
}

/** Admin dashboard stats */
export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  totalUsers: number;
  pendingOrders: number;
  lowStockProducts: number;
  recentOrders: Order[];
  topProducts: Product[];
}

// ============================================================================
// UI STATE TYPES
// ============================================================================

/** Toast notification */
export interface Toast {
  id: string;
  type: "success" | "error" | "warning" | "info";
  title: string;
  message?: string;
  duration?: number;
}

/** Loading state for async operations */
export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

/** Modal state */
export interface ModalState {
  isOpen: boolean;
  data?: unknown;
}
