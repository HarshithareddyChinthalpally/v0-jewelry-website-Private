/**
 * Centralized API Service
 * Handles all HTTP communication with the FastAPI backend
 * Uses Axios for request handling with automatic JWT token management
 */

import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL, API_ENDPOINTS } from "./constants";
import { logger } from "./logger";
import type {
  User,
  Address,
  Product,
  PaginatedProducts,
  ProductFilters,
  SortOption,
  Cart,
  AddToCartRequest,
  UpdateCartRequest,
  Order,
  CreateOrderRequest,
  Review,
  CreateReviewRequest,
  WishlistItem,
  ApiResponse,
  LoginRequest,
  VerifyOtpRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  AuthResponse,
  AddressFormData,
  ChangePasswordFormData,
  ProductFormData,
  Category,
  DashboardStats,
} from "./types";

// ============================================================================
// AXIOS INSTANCE CONFIGURATION
// ============================================================================

logger.info("API", `Axios API client initialized with baseURL: ${API_BASE_URL}`);

/**
 * Create axios instance with default configuration
 * Base URL is loaded from environment variables
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  // Enable credentials for HTTP-only cookie handling
  withCredentials: true,
});

// ============================================================================
// REQUEST INTERCEPTOR
// ============================================================================

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    logger.debug("API", `${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error: AxiosError) => {
    logger.error("API", "Request interceptor error", error);
    return Promise.reject(error);
  }
);

// ============================================================================
// RESPONSE INTERCEPTOR
// ============================================================================

/**
 * Response interceptor for error handling
 * Handles 401 errors by redirecting to login
 */
let isRedirecting = false;

apiClient.interceptors.response.use(
  (response) => {
    logger.api(
      response.config.method?.toUpperCase() || "GET",
      response.config.url || "",
      response.status
    );
    return response;
  },
  async (error: AxiosError) => {
    const method = error.config?.method?.toUpperCase() || "?";
    const url = error.config?.url || "?";
    const status = error.response?.status;
    const detail = (error.response?.data as Record<string, string>)?.detail || error.message;

    logger.error("API", `${method} ${url} -> ${status || "NETWORK_ERROR"}: ${detail}`);

    if (status === 401 && !isRedirecting) {
      logger.warn("API", "401 Unauthorized - redirecting to login");
      isRedirecting = true;
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      setTimeout(() => { isRedirecting = false; }, 3000);
    }

    return Promise.reject(error);
  }
);

// ============================================================================
// AUTHENTICATION API
// ============================================================================

export const authApi = {
  /**
   * Register a new user
   */
  register: async (data: { email: string; phone: string; first_name: string; last_name: string; password: string; confirm_password: string }): Promise<ApiResponse<AuthResponse>> => {
    const response = await apiClient.post(API_ENDPOINTS.auth.register, data);
    return response.data;
  },

  /**
   * Login with email/phone and password
   * On success, JWT is set in HTTP-only cookie
   */
  login: async (data: LoginRequest): Promise<ApiResponse<AuthResponse>> => {
    const response = await apiClient.post(API_ENDPOINTS.auth.login, data);
    return response.data;
  },

  /**
   * Verify OTP sent to email/phone
   */
  verifyOtp: async (data: VerifyOtpRequest): Promise<ApiResponse<AuthResponse>> => {
    const response = await apiClient.post(API_ENDPOINTS.auth.verifyOtp, data);
    return response.data;
  },

  /**
   * Resend OTP to email or phone
   */
  resendOtp: async (emailOrPhone: string): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.post(API_ENDPOINTS.auth.resendOtp, { email_or_phone: emailOrPhone });
    return response.data;
  },

  /**
   * Request password reset link
   */
  forgotPassword: async (data: ForgotPasswordRequest): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.post(API_ENDPOINTS.auth.forgotPassword, data);
    return response.data;
  },

  /**
   * Reset password using token from email
   */
  resetPassword: async (data: ResetPasswordRequest): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.post(API_ENDPOINTS.auth.resetPassword, data);
    return response.data;
  },

  /**
   * Get current authenticated user info
   */
  me: async (): Promise<ApiResponse<{ user: User }>> => {
    const response = await apiClient.get(API_ENDPOINTS.auth.me);
    return response.data;
  },

  /**
   * Logout current user
   * Clears JWT cookie on server side
   */
  logout: async (): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.post(API_ENDPOINTS.auth.logout);
    return response.data;
  },
};

// ============================================================================
// PRODUCTS API
// ============================================================================

export const productsApi = {
  /**
   * Get paginated list of products with optional filters
   */
  getProducts: async (
    filters?: ProductFilters,
    sort?: SortOption,
    page: number = 1,
    pageSize: number = 12
  ): Promise<ApiResponse<PaginatedProducts>> => {
    const params = new URLSearchParams();

    params.append("page", page.toString());
    params.append("page_size", pageSize.toString());

    if (sort) params.append("sort_by", sort);

    if (filters) {
      if (filters.category) params.append("category_id", filters.category);
      if (filters.minPrice !== undefined) params.append("min_price", filters.minPrice.toString());
      if (filters.maxPrice !== undefined) params.append("max_price", filters.maxPrice.toString());
      if (filters.colors?.length) params.append("color", filters.colors[0]);
      if (filters.materials?.length) params.append("material", filters.materials[0]);
      if (filters.search) params.append("q", filters.search);
    }

    const response = await apiClient.get(`${API_ENDPOINTS.products.list}?${params}`);
    return response.data;
  },

  /**
   * Get single product by ID or slug
   */
  getProduct: async (id: string): Promise<ApiResponse<Product>> => {
    const response = await apiClient.get(API_ENDPOINTS.products.detail(id));
    return response.data;
  },

  /**
   * Search products by query string
   */
  searchProducts: async (query: string): Promise<ApiResponse<Product[]>> => {
    const response = await apiClient.get(`${API_ENDPOINTS.products.search}?q=${encodeURIComponent(query)}`);
    return response.data;
  },

  /**
   * Get featured products for homepage
   */
  getFeatured: async (): Promise<ApiResponse<{ products: Product[] }>> => {
    const response = await apiClient.get(API_ENDPOINTS.products.featured);
    return response.data;
  },

  /**
   * Get all product categories
   */
  getCategories: async (): Promise<ApiResponse<Category[]>> => {
    const response = await apiClient.get(API_ENDPOINTS.products.categories);
    return response.data;
  },

  /**
   * Get product reviews
   */
  getReviews: async (productId: string): Promise<ApiResponse<Review[]>> => {
    const response = await apiClient.get(`${API_ENDPOINTS.products.detail(productId)}/reviews`);
    return response.data;
  },

  /**
   * Create a product review
   */
  createReview: async (data: CreateReviewRequest): Promise<ApiResponse<Review>> => {
    const response = await apiClient.post(`${API_ENDPOINTS.products.detail(data.productId)}/reviews`, data);
    return response.data;
  },
};

// ============================================================================
// CART API
// ============================================================================

export const cartApi = {
  /**
   * Get current user's cart
   */
  getCart: async (): Promise<ApiResponse<{ cart: Cart }>> => {
    const response = await apiClient.get(API_ENDPOINTS.cart.get);
    return response.data;
  },

  /**
   * Add item to cart
   */
  addToCart: async (data: AddToCartRequest): Promise<ApiResponse<{ cart: Cart }>> => {
    const response = await apiClient.post(API_ENDPOINTS.cart.add, data);
    return response.data;
  },

  /**
   * Update cart item quantity
   */
  updateCartItem: async (data: UpdateCartRequest): Promise<ApiResponse<{ cart: Cart }>> => {
    const response = await apiClient.put(API_ENDPOINTS.cart.update, data);
    return response.data;
  },

  /**
   * Remove item from cart
   */
  removeFromCart: async (itemId: string): Promise<ApiResponse<{ cart: Cart }>> => {
    const response = await apiClient.delete(API_ENDPOINTS.cart.remove(itemId));
    return response.data;
  },

  /**
   * Clear entire cart
   */
  clearCart: async (): Promise<ApiResponse<{ cart: Cart }>> => {
    const response = await apiClient.delete(API_ENDPOINTS.cart.clear);
    return response.data;
  },

  /**
   * Merge localStorage cart items into backend cart (called on login)
   */
  mergeCart: async (items: { productId: string; quantity: number; selectedColor?: string; selectedSize?: string }[]): Promise<ApiResponse<{ cart: Cart }>> => {
    const response = await apiClient.post(API_ENDPOINTS.cart.merge, { items });
    return response.data;
  },
};

// ============================================================================
// ORDERS API
// ============================================================================

export const ordersApi = {
  /**
   * Get all orders for current user
   */
  getOrders: async (page: number = 1, pageSize: number = 20): Promise<ApiResponse<Order[]>> => {
    const response = await apiClient.get(`${API_ENDPOINTS.orders.list}?page=${page}&page_size=${pageSize}`);
    return response.data;
  },

  /**
   * Get single order by ID
   */
  getOrder: async (id: string): Promise<ApiResponse<Order>> => {
    const response = await apiClient.get(API_ENDPOINTS.orders.detail(id));
    return response.data;
  },

  /**
   * Create a new order from current cart
   */
  createOrder: async (data: CreateOrderRequest): Promise<ApiResponse<Order>> => {
    const response = await apiClient.post(API_ENDPOINTS.orders.create, data);
    return response.data;
  },

  /**
   * Cancel an order
   */
  cancelOrder: async (id: string): Promise<ApiResponse<Order>> => {
    const response = await apiClient.post(API_ENDPOINTS.orders.cancel(id));
    return response.data;
  },
};

// ============================================================================
// USER API
// ============================================================================

export const userApi = {
  /**
   * Get current user profile
   */
  getProfile: async (): Promise<ApiResponse<User>> => {
    const response = await apiClient.get(API_ENDPOINTS.users.profile);
    return response.data;
  },

  /**
   * Update user profile
   */
  updateProfile: async (data: Partial<User>): Promise<ApiResponse<User>> => {
    const response = await apiClient.put(API_ENDPOINTS.users.updateProfile, data);
    return response.data;
  },

  /**
   * Get user's saved addresses
   */
  getAddresses: async (): Promise<ApiResponse<Address[]>> => {
    const response = await apiClient.get(API_ENDPOINTS.users.addresses);
    return response.data;
  },

  /**
   * Add a new address
   */
  addAddress: async (data: AddressFormData): Promise<ApiResponse<Address>> => {
    const response = await apiClient.post(API_ENDPOINTS.users.addAddress, data);
    return response.data;
  },

  /**
   * Update an existing address
   */
  updateAddress: async (id: string, data: AddressFormData): Promise<ApiResponse<Address>> => {
    const response = await apiClient.put(API_ENDPOINTS.users.updateAddress(id), data);
    return response.data;
  },

  /**
   * Delete an address
   */
  deleteAddress: async (id: string): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.delete(API_ENDPOINTS.users.deleteAddress(id));
    return response.data;
  },

  /**
   * Get user's wishlist
   */
  getWishlist: async (): Promise<ApiResponse<WishlistItem[]>> => {
    const response = await apiClient.get(API_ENDPOINTS.users.wishlist);
    return response.data;
  },

  /**
   * Add product to wishlist
   */
  addToWishlist: async (productId: string): Promise<ApiResponse<WishlistItem>> => {
    const response = await apiClient.post(API_ENDPOINTS.users.addToWishlist, { productId });
    return response.data;
  },

  /**
   * Remove product from wishlist
   */
  removeFromWishlist: async (productId: string): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.delete(`${API_ENDPOINTS.users.removeFromWishlist}/${productId}`);
    return response.data;
  },

  /**
   * Change user password
   */
  changePassword: async (data: ChangePasswordFormData): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.post(API_ENDPOINTS.users.changePassword, data);
    return response.data;
  },
};

// ============================================================================
// ADMIN API
// ============================================================================

export const adminApi = {
  // Product Management
  products: {
    getProducts: async (page: number = 1, pageSize: number = 20): Promise<ApiResponse<PaginatedProducts>> => {
      const response = await apiClient.get(`${API_ENDPOINTS.admin.products.list}?page=${page}&page_size=${pageSize}`);
      return response.data;
    },

    createProduct: async (data: ProductFormData): Promise<ApiResponse<Product>> => {
      const response = await apiClient.post(API_ENDPOINTS.admin.products.create, data);
      return response.data;
    },

    updateProduct: async (id: string, data: ProductFormData): Promise<ApiResponse<Product>> => {
      const response = await apiClient.put(API_ENDPOINTS.admin.products.update(id), data);
      return response.data;
    },

    deleteProduct: async (id: string): Promise<ApiResponse<{ message: string }>> => {
      const response = await apiClient.delete(API_ENDPOINTS.admin.products.delete(id));
      return response.data;
    },

    uploadImages: async (productId: string, files: FormData): Promise<ApiResponse<string[]>> => {
      const response = await apiClient.post(API_ENDPOINTS.admin.products.uploadImages(productId), files, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },

    uploadVideo: async (productId: string, file: FormData): Promise<ApiResponse<string>> => {
      const response = await apiClient.post(API_ENDPOINTS.admin.products.uploadVideo(productId), file, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
  },

  // Order Management
  orders: {
    getOrders: async (status?: string, page: number = 1, pageSize: number = 20): Promise<ApiResponse<{ orders: Order[]; total: number }>> => {
      const params = new URLSearchParams({ page: page.toString(), page_size: pageSize.toString() });
      if (status) params.append("status_filter", status);
      const response = await apiClient.get(`${API_ENDPOINTS.admin.orders.list}?${params}`);
      return response.data;
    },

    getOrder: async (id: string): Promise<ApiResponse<Order>> => {
      const response = await apiClient.get(API_ENDPOINTS.admin.orders.detail(id));
      return response.data;
    },

    updateStatus: async (id: string, status: string, trackingId?: string, courier?: string): Promise<ApiResponse<Order>> => {
      const response = await apiClient.put(API_ENDPOINTS.admin.orders.updateStatus(id), { status, tracking_id: trackingId, courier });
      return response.data;
    },

    addTracking: async (id: string, trackingId: string, courier: string): Promise<ApiResponse<Order>> => {
      const response = await apiClient.put(API_ENDPOINTS.admin.orders.addTracking(id), { trackingId, courier });
      return response.data;
    },
  },

  // User Management
  users: {
    getUsers: async (page: number = 1, pageSize: number = 20): Promise<ApiResponse<{ users: User[]; total: number }>> => {
      const response = await apiClient.get(`${API_ENDPOINTS.admin.users.list}?page=${page}&page_size=${pageSize}`);
      return response.data;
    },

    getUser: async (id: string): Promise<ApiResponse<User>> => {
      const response = await apiClient.get(API_ENDPOINTS.admin.users.detail(id));
      return response.data;
    },

    updateUser: async (id: string, data: Partial<User>): Promise<ApiResponse<User>> => {
      const response = await apiClient.put(API_ENDPOINTS.admin.users.update(id), data);
      return response.data;
    },
  },

  // Category Management
  categories: {
    getCategories: async (): Promise<ApiResponse<Category[]>> => {
      const response = await apiClient.get(API_ENDPOINTS.admin.categories.list);
      return response.data;
    },

    createCategory: async (data: Partial<Category>): Promise<ApiResponse<Category>> => {
      const response = await apiClient.post(API_ENDPOINTS.admin.categories.create, data);
      return response.data;
    },

    updateCategory: async (id: string, data: Partial<Category>): Promise<ApiResponse<Category>> => {
      const response = await apiClient.put(API_ENDPOINTS.admin.categories.update(id), data);
      return response.data;
    },

    deleteCategory: async (id: string): Promise<ApiResponse<{ message: string }>> => {
      const response = await apiClient.delete(API_ENDPOINTS.admin.categories.delete(id));
      return response.data;
    },
  },

  // Dashboard Stats
  getDashboardStats: async (): Promise<ApiResponse<DashboardStats>> => {
    const response = await apiClient.get(API_ENDPOINTS.admin.dashboard);
    return response.data;
  },

  // Store Settings
  getSettings: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.get(API_ENDPOINTS.admin.settings);
    return response.data;
  },
};

// ============================================================================
// UNIFIED API OBJECT FOR COMPONENTS
// Uses real backend API calls
// ============================================================================

export const api = {
  products: {
    getAll: async (filters?: {
      category?: string;
      sortBy?: string;
      minPrice?: number;
      maxPrice?: number;
      search?: string;
      limit?: number;
    }): Promise<Product[]> => {
      try {
        // If there's a search query, use the search endpoint
        if (filters?.search) {
          const params = new URLSearchParams();
          params.append("q", filters.search);
          params.append("page", "1");
          params.append("page_size", (filters?.limit || 48).toString());
          const response = await apiClient.get(`${API_ENDPOINTS.products.search}?${params}`);
          return response.data?.data?.products || [];
        }

        const params = new URLSearchParams();
        params.append("page", "1");
        params.append("page_size", (filters?.limit || 48).toString());

        if (filters?.category) params.append("category_id", filters.category);
        if (filters?.minPrice !== undefined) params.append("min_price", filters.minPrice.toString());
        if (filters?.maxPrice !== undefined) params.append("max_price", filters.maxPrice.toString());
        if (filters?.sortBy) {
          const sortMap: Record<string, string> = {
            "price-low-high": "price_low",
            "price-high-low": "price_high",
            "newest": "newest",
            "popularity": "popular",
            "rating": "rating",
          };
          params.append("sort_by", sortMap[filters.sortBy] || "newest");
        }

        const response = await apiClient.get(`${API_ENDPOINTS.products.list}?${params}`);
        return response.data?.data?.products || [];
      } catch (error) {
        logger.error("PRODUCTS", "Failed to fetch products", error);
        return [];
      }
    },
    getById: async (id: string): Promise<Product | null> => {
      try {
        const response = await apiClient.get(API_ENDPOINTS.products.detail(id));
        return response.data?.data?.product || null;
      } catch (error) {
        logger.error("PRODUCTS", "Failed to fetch product by ID", error);
        return null;
      }
    },
    getFeatured: async (): Promise<Product[]> => {
      try {
        const response = await apiClient.get(API_ENDPOINTS.products.featured);
        return response.data?.data?.products || [];
      } catch (error) {
        logger.error("PRODUCTS", "Failed to fetch featured products", error);
        return [];
      }
    },
    getNew: async (): Promise<Product[]> => {
      try {
        const params = new URLSearchParams({ page: "1", page_size: "8", sort_by: "newest" });
        const response = await apiClient.get(`${API_ENDPOINTS.products.list}?${params}`);
        return response.data?.data?.products || [];
      } catch (error) {
        logger.error("PRODUCTS", "Failed to fetch new products", error);
        return [];
      }
    },
    getBestsellers: async (): Promise<Product[]> => {
      try {
        const params = new URLSearchParams({ page: "1", page_size: "8", badge: "bestseller", sort_by: "popular" });
        const response = await apiClient.get(`${API_ENDPOINTS.products.list}?${params}`);
        return response.data?.data?.products || [];
      } catch (error) {
        logger.error("PRODUCTS", "Failed to fetch bestsellers", error);
        return [];
      }
    },
    getTrending: async (): Promise<Product[]> => {
      try {
        const params = new URLSearchParams({ page: "1", page_size: "8", badge: "trending", sort_by: "popular" });
        const response = await apiClient.get(`${API_ENDPOINTS.products.list}?${params}`);
        return response.data?.data?.products || [];
      } catch (error) {
        logger.error("PRODUCTS", "Failed to fetch trending products", error);
        return [];
      }
    },
    getBudgetPicks: async (): Promise<Product[]> => {
      try {
        const params = new URLSearchParams({ page: "1", page_size: "8", max_price: "1000", sort_by: "popular" });
        const response = await apiClient.get(`${API_ENDPOINTS.products.list}?${params}`);
        return response.data?.data?.products || [];
      } catch (error) {
        logger.error("PRODUCTS", "Failed to fetch budget picks", error);
        return [];
      }
    },
    getCategories: async (): Promise<Array<{ id: string; name: string; slug: string; image?: string }>> => {
      try {
        const response = await apiClient.get(API_ENDPOINTS.products.categories);
        return response.data?.data?.categories || [];
      } catch (error) {
        logger.error("PRODUCTS", "Failed to fetch categories", error);
        return [];
      }
    },
  },
  orders: {
    getAll: async (): Promise<Order[]> => {
      try {
        const response = await apiClient.get(API_ENDPOINTS.orders.list);
        return response.data?.data?.orders || response.data?.data || [];
      } catch (error) {
        logger.error("ORDERS", "Failed to fetch orders", error);
        return [];
      }
    },
    getById: async (id: string): Promise<Order | null> => {
      try {
        const response = await apiClient.get(API_ENDPOINTS.orders.detail(id));
        return response.data?.data?.order || response.data?.data || null;
      } catch (error) {
        logger.error("ORDERS", "Failed to fetch order by ID", error);
        return null;
      }
    },
  },
  wishlist: {
    getAll: async (): Promise<Product[]> => {
      try {
        const response = await apiClient.get(API_ENDPOINTS.users.wishlist);
        return response.data?.data?.items || response.data?.data || [];
      } catch (error) {
        logger.error("WISHLIST", "Failed to fetch wishlist", error);
        return [];
      }
    },
  },
  addresses: {
    getAll: async (): Promise<Address[]> => {
      try {
        const response = await apiClient.get(API_ENDPOINTS.users.addresses);
        return response.data?.data?.addresses || response.data?.data || [];
      } catch (error) {
        logger.error("ADDRESSES", "Failed to fetch addresses", error);
        return [];
      }
    },
  },
  users: userApi,
};

// Export the axios instance for custom requests
export default apiClient;
