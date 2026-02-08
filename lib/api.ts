/**
 * Centralized API Service
 * Handles all HTTP communication with the FastAPI backend
 * Uses Axios for request handling with automatic JWT token management
 */

import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL, API_ENDPOINTS } from "./constants";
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

/**
 * Request interceptor to add authentication headers
 * JWT token is stored in HTTP-only cookies, automatically sent with requests
 */
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Add any custom headers if needed
    // JWT is handled automatically via HTTP-only cookies
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// ============================================================================
// RESPONSE INTERCEPTOR
// ============================================================================

/**
 * Response interceptor for error handling and token refresh
 * Handles 401 errors by attempting to refresh the token
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;

    // If we get a 401 and haven't already tried to refresh
    if (error.response?.status === 401 && originalRequest) {
      try {
        // Attempt to refresh the token
        await apiClient.post(API_ENDPOINTS.auth.refresh);
        // Retry the original request
        return apiClient(originalRequest);
      } catch (refreshError) {
        // If refresh fails, redirect to login
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// ============================================================================
// AUTHENTICATION API
// ============================================================================

export const authApi = {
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
   * Used for two-factor authentication
   */
  verifyOtp: async (data: VerifyOtpRequest): Promise<ApiResponse<AuthResponse>> => {
    const response = await apiClient.post(API_ENDPOINTS.auth.verifyOtp, data);
    return response.data;
  },

  /**
   * Request password reset link
   * Sends email/SMS with reset instructions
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
    
    // Add pagination
    params.append("page", page.toString());
    params.append("pageSize", pageSize.toString());
    
    // Add sort
    if (sort) params.append("sort", sort);
    
    // Add filters
    if (filters) {
      if (filters.category) params.append("category", filters.category);
      if (filters.minPrice !== undefined) params.append("minPrice", filters.minPrice.toString());
      if (filters.maxPrice !== undefined) params.append("maxPrice", filters.maxPrice.toString());
      if (filters.colors?.length) params.append("colors", filters.colors.join(","));
      if (filters.materials?.length) params.append("materials", filters.materials.join(","));
      if (filters.occasions?.length) params.append("occasions", filters.occasions.join(","));
      if (filters.inStock !== undefined) params.append("inStock", filters.inStock.toString());
      if (filters.search) params.append("search", filters.search);
    }

    const response = await apiClient.get(`${API_ENDPOINTS.products.list}?${params}`);
    return response.data;
  },

  /**
   * Get single product by ID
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
  getCart: async (): Promise<ApiResponse<Cart>> => {
    const response = await apiClient.get(API_ENDPOINTS.cart.get);
    return response.data;
  },

  /**
   * Add item to cart
   */
  addToCart: async (data: AddToCartRequest): Promise<ApiResponse<Cart>> => {
    const response = await apiClient.post(API_ENDPOINTS.cart.add, data);
    return response.data;
  },

  /**
   * Update cart item quantity
   */
  updateCartItem: async (data: UpdateCartRequest): Promise<ApiResponse<Cart>> => {
    const response = await apiClient.put(API_ENDPOINTS.cart.update, data);
    return response.data;
  },

  /**
   * Remove item from cart
   */
  removeFromCart: async (itemId: string): Promise<ApiResponse<Cart>> => {
    const response = await apiClient.delete(`${API_ENDPOINTS.cart.remove}/${itemId}`);
    return response.data;
  },

  /**
   * Clear entire cart
   */
  clearCart: async (): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.delete(API_ENDPOINTS.cart.clear);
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
  getOrders: async (): Promise<ApiResponse<Order[]>> => {
    const response = await apiClient.get(API_ENDPOINTS.orders.list);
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
    const response = await apiClient.put(API_ENDPOINTS.users.changePassword, data);
    return response.data;
  },
};

// ============================================================================
// ADMIN API
// ============================================================================

export const adminApi = {
  // Product Management
  products: {
    /**
     * Get all products for admin
     */
    getProducts: async (page: number = 1, pageSize: number = 20): Promise<ApiResponse<PaginatedProducts>> => {
      const response = await apiClient.get(`${API_ENDPOINTS.admin.products.list}?page=${page}&pageSize=${pageSize}`);
      return response.data;
    },

    /**
     * Create a new product
     */
    createProduct: async (data: ProductFormData): Promise<ApiResponse<Product>> => {
      const response = await apiClient.post(API_ENDPOINTS.admin.products.create, data);
      return response.data;
    },

    /**
     * Update an existing product
     */
    updateProduct: async (id: string, data: ProductFormData): Promise<ApiResponse<Product>> => {
      const response = await apiClient.put(API_ENDPOINTS.admin.products.update(id), data);
      return response.data;
    },

    /**
     * Delete a product
     */
    deleteProduct: async (id: string): Promise<ApiResponse<{ message: string }>> => {
      const response = await apiClient.delete(API_ENDPOINTS.admin.products.delete(id));
      return response.data;
    },

    /**
     * Upload product images to Cloudinary
     */
    uploadImages: async (productId: string, files: FormData): Promise<ApiResponse<string[]>> => {
      const response = await apiClient.post(API_ENDPOINTS.admin.products.uploadImages(productId), files, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },

    /**
     * Upload product video to Cloudinary
     */
    uploadVideo: async (productId: string, file: FormData): Promise<ApiResponse<string>> => {
      const response = await apiClient.post(API_ENDPOINTS.admin.products.uploadVideo(productId), file, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
  },

  // Order Management
  orders: {
    /**
     * Get all orders for admin
     */
    getOrders: async (status?: string, page: number = 1, pageSize: number = 20): Promise<ApiResponse<{ orders: Order[]; total: number }>> => {
      const params = new URLSearchParams({ page: page.toString(), pageSize: pageSize.toString() });
      if (status) params.append("status", status);
      const response = await apiClient.get(`${API_ENDPOINTS.admin.orders.list}?${params}`);
      return response.data;
    },

    /**
     * Get single order details
     */
    getOrder: async (id: string): Promise<ApiResponse<Order>> => {
      const response = await apiClient.get(API_ENDPOINTS.admin.orders.detail(id));
      return response.data;
    },

    /**
     * Update order status
     */
    updateStatus: async (id: string, status: string): Promise<ApiResponse<Order>> => {
      const response = await apiClient.put(API_ENDPOINTS.admin.orders.updateStatus(id), { status });
      return response.data;
    },

    /**
     * Add tracking ID to order
     */
    addTracking: async (id: string, trackingId: string): Promise<ApiResponse<Order>> => {
      const response = await apiClient.put(API_ENDPOINTS.admin.orders.addTracking(id), { trackingId });
      return response.data;
    },
  },

  // User Management
  users: {
    /**
     * Get all users
     */
    getUsers: async (page: number = 1, pageSize: number = 20): Promise<ApiResponse<{ users: User[]; total: number }>> => {
      const response = await apiClient.get(`${API_ENDPOINTS.admin.users.list}?page=${page}&pageSize=${pageSize}`);
      return response.data;
    },

    /**
     * Get single user details
     */
    getUser: async (id: string): Promise<ApiResponse<User>> => {
      const response = await apiClient.get(API_ENDPOINTS.admin.users.detail(id));
      return response.data;
    },

    /**
     * Update user details
     */
    updateUser: async (id: string, data: Partial<User>): Promise<ApiResponse<User>> => {
      const response = await apiClient.put(API_ENDPOINTS.admin.users.update(id), data);
      return response.data;
    },
  },

  // Category Management
  categories: {
    /**
     * Get all categories
     */
    getCategories: async (): Promise<ApiResponse<Category[]>> => {
      const response = await apiClient.get(API_ENDPOINTS.admin.categories.list);
      return response.data;
    },

    /**
     * Create a new category
     */
    createCategory: async (data: Partial<Category>): Promise<ApiResponse<Category>> => {
      const response = await apiClient.post(API_ENDPOINTS.admin.categories.create, data);
      return response.data;
    },

    /**
     * Update a category
     */
    updateCategory: async (id: string, data: Partial<Category>): Promise<ApiResponse<Category>> => {
      const response = await apiClient.put(API_ENDPOINTS.admin.categories.update(id), data);
      return response.data;
    },

    /**
     * Delete a category
     */
    deleteCategory: async (id: string): Promise<ApiResponse<{ message: string }>> => {
      const response = await apiClient.delete(API_ENDPOINTS.admin.categories.delete(id));
      return response.data;
    },
  },

  // Dashboard Stats
  /**
   * Get dashboard statistics
   */
  getDashboardStats: async (): Promise<ApiResponse<DashboardStats>> => {
    const response = await apiClient.get("/admin/dashboard/stats");
    return response.data;
  },
};

// ============================================================================
// MOCK API FOR DEVELOPMENT
// ============================================================================

/** Mock products matching the Product type interface */
const mockProducts: Product[] = [
  {
    id: "1",
    name: "Traditional Gold Plated Jhumka Earrings",
    slug: "traditional-gold-plated-jhumka-earrings",
    description: "Beautiful handcrafted jhumka earrings with intricate detailing. Perfect for weddings and festive occasions.",
    price: 1999,
    discountedPrice: 1499,
    images: [
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1515562141207-7a84e5dc4c8f?w=400&h=400&fit=crop"
    ],
    categoryId: "cat-earrings",
    categoryName: "earrings",
    stock: 15,
    badge: "new",
    material: "Gold Plated Brass",
    color: "Gold",
    weight: "18 grams",
    rating: 4.5,
    reviewsCount: 23,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "2",
    name: "Kundan Choker Necklace Set",
    slug: "kundan-choker-necklace-set",
    description: "Exquisite kundan choker necklace with matching earrings. A statement piece for special occasions.",
    price: 3999,
    discountedPrice: 2999,
    images: [
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop"
    ],
    categoryId: "cat-necklaces",
    categoryName: "necklaces",
    stock: 8,
    badge: "bestseller",
    material: "Kundan with Gold Plating",
    color: "Gold/Multi",
    weight: "45 grams",
    rating: 4.8,
    reviewsCount: 56,
    createdAt: "2024-01-05T00:00:00Z",
    updatedAt: "2024-01-05T00:00:00Z",
  },
  {
    id: "3",
    name: "Pearl Drop Earrings",
    slug: "pearl-drop-earrings",
    description: "Elegant pearl drop earrings with gold accents. Perfect for both casual and formal wear.",
    price: 1299,
    discountedPrice: 899,
    images: [
      "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=400&h=400&fit=crop"
    ],
    categoryId: "cat-earrings",
    categoryName: "earrings",
    stock: 25,
    badge: "new",
    material: "Pearl with Gold Plating",
    color: "White/Gold",
    weight: "8 grams",
    rating: 4.2,
    reviewsCount: 15,
    createdAt: "2024-01-10T00:00:00Z",
    updatedAt: "2024-01-10T00:00:00Z",
  },
  {
    id: "4",
    name: "Antique Gold Bangle Set",
    slug: "antique-gold-bangle-set",
    description: "Set of 4 antique gold finish bangles with traditional patterns. Stack them for a bold look.",
    price: 2499,
    discountedPrice: 1799,
    images: [
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop"
    ],
    categoryId: "cat-bangles",
    categoryName: "bangles",
    stock: 12,
    badge: "trending",
    material: "Antique Gold Plated Brass",
    color: "Antique Gold",
    weight: "60 grams",
    rating: 4.6,
    reviewsCount: 34,
    createdAt: "2024-01-15T00:00:00Z",
    updatedAt: "2024-01-15T00:00:00Z",
  },
  {
    id: "5",
    name: "Temple Design Statement Ring",
    slug: "temple-design-statement-ring",
    description: "Stunning temple design ring with intricate carvings. A piece that tells a story.",
    price: 999,
    discountedPrice: 699,
    images: [
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop"
    ],
    categoryId: "cat-rings",
    categoryName: "rings",
    stock: 20,
    material: "Temple Gold Plated",
    color: "Gold",
    weight: "12 grams",
    rating: 4.0,
    reviewsCount: 9,
    createdAt: "2024-01-20T00:00:00Z",
    updatedAt: "2024-01-20T00:00:00Z",
  },
  {
    id: "6",
    name: "Silver Anklet with Bells",
    slug: "silver-anklet-with-bells",
    description: "Traditional silver anklet with tiny bells. Creates a melodious sound with every step.",
    price: 799,
    discountedPrice: 599,
    images: [
      "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=400&h=400&fit=crop"
    ],
    categoryId: "cat-anklets",
    categoryName: "anklets",
    stock: 30,
    badge: "new",
    material: "Sterling Silver",
    color: "Silver",
    weight: "15 grams",
    rating: 4.3,
    reviewsCount: 18,
    createdAt: "2024-02-01T00:00:00Z",
    updatedAt: "2024-02-01T00:00:00Z",
  },
  {
    id: "7",
    name: "Meenakari Bracelet",
    slug: "meenakari-bracelet",
    description: "Colorful meenakari bracelet with traditional Rajasthani art. A vibrant accessory for any outfit.",
    price: 1599,
    discountedPrice: 1299,
    images: [
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=400&h=400&fit=crop"
    ],
    categoryId: "cat-bracelets",
    categoryName: "bracelets",
    stock: 18,
    badge: "bestseller",
    material: "Meenakari on Brass",
    color: "Multi",
    weight: "22 grams",
    rating: 4.7,
    reviewsCount: 41,
    createdAt: "2024-02-05T00:00:00Z",
    updatedAt: "2024-02-05T00:00:00Z",
  },
  {
    id: "8",
    name: "Bridal Maang Tikka",
    slug: "bridal-maang-tikka",
    description: "Stunning bridal maang tikka with pearls and kundan work. Complete your bridal look.",
    price: 2799,
    discountedPrice: 1999,
    images: [
      "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?w=400&h=400&fit=crop"
    ],
    categoryId: "cat-hair-accessories",
    categoryName: "hair-accessories",
    stock: 6,
    badge: "limited",
    material: "Kundan with Pearls",
    color: "Gold/Pearl",
    weight: "25 grams",
    rating: 4.9,
    reviewsCount: 67,
    createdAt: "2024-02-10T00:00:00Z",
    updatedAt: "2024-02-10T00:00:00Z",
  },
];

const mockOrders = [
  {
    id: "VJ12345ABC",
    orderNumber: "VJ24010001",
    items: [
      {
        id: "item1",
        productId: mockProducts[0].id,
        productName: mockProducts[0].name,
        productImage: mockProducts[0].images[0],
        quantity: 1,
        price: 1499,
      },
      {
        id: "item2",
        productId: mockProducts[2].id,
        productName: mockProducts[2].name,
        productImage: mockProducts[2].images[0],
        quantity: 2,
        price: 899,
      },
    ],
    subtotal: 3297,
    shipping: 0,
    tax: 0,
    discount: 0,
    total: 3297,
    status: "delivered" as const,
    paymentMethod: "upi" as const,
    paymentStatus: "completed" as const,
    shippingAddress: {
      id: "addr1",
      userId: "mock-user-1",
      fullName: "Priya Sharma",
      phone: "9876543210",
      houseFlat: "123, Green Park",
      street: "Hauz Khas",
      city: "New Delhi",
      state: "Delhi",
      zipCode: "110016",
      country: "India",
      isDefault: true,
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
    },
    createdAt: "2024-01-15T10:30:00Z",
    updatedAt: "2024-01-20T14:00:00Z",
  },
  {
    id: "VJ67890DEF",
    orderNumber: "VJ24010002",
    items: [
      {
        id: "item3",
        productId: mockProducts[1].id,
        productName: mockProducts[1].name,
        productImage: mockProducts[1].images[0],
        quantity: 1,
        price: 2999,
      },
    ],
    subtotal: 2999,
    shipping: 0,
    tax: 0,
    discount: 0,
    total: 2999,
    status: "shipped" as const,
    paymentMethod: "upi" as const,
    paymentStatus: "completed" as const,
    shippingAddress: {
      id: "addr1",
      userId: "mock-user-1",
      fullName: "Priya Sharma",
      phone: "9876543210",
      houseFlat: "123, Green Park",
      street: "Hauz Khas",
      city: "New Delhi",
      state: "Delhi",
      zipCode: "110016",
      country: "India",
      isDefault: true,
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
    },
    createdAt: "2024-01-25T15:45:00Z",
    updatedAt: "2024-01-27T09:00:00Z",
  },
];

const mockAddresses: Address[] = [
  {
    id: "addr1",
    userId: "mock-user-1",
    fullName: "Priya Sharma",
    phone: "9876543210",
    houseFlat: "123, Green Park",
    street: "Hauz Khas, Near Metro Station",
    city: "New Delhi",
    state: "Delhi",
    zipCode: "110016",
    country: "India",
    isDefault: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "addr2",
    userId: "mock-user-1",
    fullName: "Priya Sharma",
    phone: "9876543210",
    houseFlat: "456, MG Road",
    street: "Indiranagar",
    city: "Bangalore",
    state: "Karnataka",
    zipCode: "560038",
    country: "India",
    isDefault: false,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
];

// ============================================================================
// UNIFIED API OBJECT FOR COMPONENTS
// ============================================================================

/** Unified API object for easy imports in components */
export const mockApi = {
  products: {
    getAll: async (filters?: { 
      category?: string; 
      sortBy?: string; 
      minPrice?: number; 
      maxPrice?: number;
      limit?: number;
    }): Promise<Product[]> => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      let filtered = [...mockProducts];
      
      if (filters?.category) {
        filtered = filtered.filter((p) => p.categoryName === filters.category);
      }
      if (filters?.minPrice !== undefined) {
        const effectivePrice = (p: Product) => p.discountedPrice || p.price;
        filtered = filtered.filter((p) => effectivePrice(p) >= filters.minPrice!);
      }
      if (filters?.maxPrice !== undefined) {
        const effectivePrice = (p: Product) => p.discountedPrice || p.price;
        filtered = filtered.filter((p) => effectivePrice(p) <= filters.maxPrice!);
      }
      if (filters?.sortBy === "price-low-high") {
        filtered.sort((a, b) => (a.discountedPrice || a.price) - (b.discountedPrice || b.price));
      } else if (filters?.sortBy === "price-high-low") {
        filtered.sort((a, b) => (b.discountedPrice || b.price) - (a.discountedPrice || a.price));
      }
      if (filters?.limit) {
        filtered = filtered.slice(0, filters.limit);
      }
      
      return filtered;
    },
    getById: async (id: string): Promise<Product | null> => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return mockProducts.find((p) => p.id === id) || null;
    },
    getFeatured: async (): Promise<Product[]> => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return mockProducts.filter((p) => p.badge === "bestseller" || p.badge === "trending");
    },
    getNew: async (): Promise<Product[]> => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return mockProducts.filter((p) => p.badge === "new");
    },
  },
  orders: {
    getAll: async () => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return mockOrders;
    },
    getById: async (id: string) => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return mockOrders.find((o) => o.id === id) || null;
    },
  },
  wishlist: {
    getAll: async (): Promise<Product[]> => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return mockProducts.slice(0, 3);
    },
  },
  addresses: {
    getAll: async (): Promise<Address[]> => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return mockAddresses;
    },
  },
};

// Export api as alias for mockApi (used by components)
export const api = mockApi;

// Export the axios instance for custom requests  
export default apiClient;
