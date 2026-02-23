/**
 * Razorpay Payment Integration
 * Secure payment processing for Indian e-commerce
 * Supports UPI, Cards, Net Banking, Wallets
 */

// ============================================================================
// TYPES
// ============================================================================

export interface RazorpayOrder {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
  attempts: number;
  created_at: number;
}

export interface RazorpayPaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface RazorpayError {
  code: string;
  description: string;
  source: string;
  step: string;
  reason: string;
  metadata: {
    order_id: string;
    payment_id: string;
  };
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color: string;
  };
  modal?: {
    ondismiss: () => void;
    escape: boolean;
    backdropclose: boolean;
  };
  handler: (response: RazorpayPaymentResponse) => void;
}

export interface CreateOrderPayload {
  amount: number; // Amount in paise (multiply rupees by 100)
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
  shippingAddress: {
    fullName: string;
    phone: string;
    email: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: Array<{
    productId: string;
    quantity: number;
    price: number;
  }>;
  idempotencyKey?: string;
}

export interface PaymentVerificationPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  orderId: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1";

// Key ID is fetched dynamically from server action - never stored as env on client
let RAZORPAY_KEY_ID = "";

/**
 * Get Razorpay key ID from server action (cached after first call)
 */
async function fetchRazorpayKeyId(): Promise<string> {
  if (RAZORPAY_KEY_ID) return RAZORPAY_KEY_ID;
  
  try {
    const { getRazorpayConfig } = await import("@/app/actions/razorpay");
    const config = await getRazorpayConfig();
    RAZORPAY_KEY_ID = config.keyId;
    return RAZORPAY_KEY_ID;
  } catch {
    return "";
  }
}

// Brand configuration for Razorpay checkout
const RAZORPAY_BRAND = {
  name: "VivoJewels",
  description: "Premium Handcrafted Jewelry",
  themeColor: "#8B5A2B", // Primary brand color
  logo: "/logo-icon.svg",
};

// ============================================================================
// RAZORPAY SCRIPT LOADER
// ============================================================================

let razorpayScriptLoaded = false;

/**
 * Load Razorpay checkout script dynamically
 * Only loads once and caches the result
 */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (razorpayScriptLoaded) {
      resolve(true);
      return;
    }

    if (typeof window === "undefined") {
      resolve(false);
      return;
    }

    // Check if already loaded
    if ((window as Window & { Razorpay?: unknown }).Razorpay) {
      razorpayScriptLoaded = true;
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      razorpayScriptLoaded = true;
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
}

// ============================================================================
// API FUNCTIONS
// ============================================================================

/**
 * Create Razorpay order via backend
 * Backend creates order and returns order ID
 * 
 * SECURITY: Order is created on server with secret key
 * Frontend only receives order_id, not secret key
 */
export async function createRazorpayOrder(
  payload: CreateOrderPayload
): Promise<{ orderId: string; razorpayOrderId: string; amount: number }> {
  const response = await fetch(`${API_BASE_URL}/payments/create-order`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include", // Include HTTP-only cookies for auth
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to create order");
  }

  return response.json();
}

/**
 * Verify payment signature on backend
 * 
 * SECURITY: Signature verification happens on server
 * using Razorpay secret key (never exposed to frontend)
 */
export async function verifyPayment(
  payload: PaymentVerificationPayload
): Promise<{ success: boolean; orderId: string; message: string }> {
  const response = await fetch(`${API_BASE_URL}/payments/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Payment verification failed");
  }

  return response.json();
}

/**
 * Get payment status from backend
 */
export async function getPaymentStatus(
  paymentId: string
): Promise<{ status: string; method: string; amount: number }> {
  const response = await fetch(
    `${API_BASE_URL}/payments/status/${paymentId}`,
    {
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to get payment status");
  }

  return response.json();
}

// ============================================================================
// RAZORPAY CHECKOUT
// ============================================================================

interface OpenCheckoutParams {
  orderId: string;
  razorpayOrderId: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  onSuccess: (response: RazorpayPaymentResponse) => void;
  onError: (error: RazorpayError) => void;
  onDismiss?: () => void;
  preferredMethod?: "upi" | "card" | "netbanking" | "wallet";
}

/**
 * Open Razorpay checkout modal
 * 
 * @param params - Checkout configuration
 * @returns Promise that resolves when checkout is initiated
 * 
 * SECURITY FEATURES:
 * 1. Key ID is public (safe to expose)
 * 2. Order created on backend with secret key
 * 3. Signature verified on backend
 * 4. Amount comes from backend (cannot be tampered)
 */
export async function openRazorpayCheckout(
  params: OpenCheckoutParams
): Promise<void> {
  const scriptLoaded = await loadRazorpayScript();

  if (!scriptLoaded) {
    throw new Error("Failed to load Razorpay SDK");
  }

  // Fetch key from server action if not cached
  const keyId = await fetchRazorpayKeyId();
  if (!keyId) {
    throw new Error("Razorpay key not configured");
  }

  const options: RazorpayOptions = {
    key: keyId,
    amount: params.amount, // Amount in paise from backend
    currency: "INR",
    name: RAZORPAY_BRAND.name,
    description: RAZORPAY_BRAND.description,
    order_id: params.razorpayOrderId,
    prefill: {
      name: params.customerName,
      email: params.customerEmail,
      contact: params.customerPhone,
    },
    notes: {
      order_id: params.orderId,
    },
    theme: {
      color: RAZORPAY_BRAND.themeColor,
    },
    modal: {
      ondismiss: () => {
        params.onDismiss?.();
      },
      escape: true,
      backdropclose: false, // Prevent accidental close
    },
    handler: params.onSuccess,
  };

  // Create Razorpay instance and open checkout
  const razorpay = new (window as Window & { Razorpay: new (options: RazorpayOptions) => { open: () => void; on: (event: string, handler: (response: RazorpayError) => void) => void } }).Razorpay(options);

  // Handle payment failures
  razorpay.on("payment.failed", params.onError);

  razorpay.open();
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Convert rupees to paise for Razorpay
 */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

/**
 * Convert paise to rupees for display
 */
export function paiseToRupees(paise: number): number {
  return paise / 100;
}

/**
 * Format payment method name for display
 */
export function formatPaymentMethod(method: string): string {
  const methods: Record<string, string> = {
    upi: "UPI",
    card: "Credit/Debit Card",
    netbanking: "Net Banking",
    wallet: "Wallet",
    emi: "EMI",
    paylater: "Pay Later",
  };
  return methods[method] || method;
}

/**
 * Check if Razorpay is properly configured
 */
export async function isRazorpayConfigured(): Promise<boolean> {
  const keyId = await fetchRazorpayKeyId();
  return !!keyId;
}

// ============================================================================
// MOCK FUNCTIONS (DEV MODE)
// ============================================================================

const DEV_MODE = false;

/**
 * Mock create order for development
 */
export async function mockCreateOrder(
  payload: CreateOrderPayload
): Promise<{ orderId: string; razorpayOrderId: string; amount: number }> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  return {
    orderId: `VJ${Date.now().toString().slice(-8)}`,
    razorpayOrderId: `order_${Date.now()}`,
    amount: payload.amount,
  };
}

/**
 * Mock verify payment for development
 */
export async function mockVerifyPayment(
  payload: PaymentVerificationPayload
): Promise<{ success: boolean; orderId: string; message: string }> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  return {
    success: true,
    orderId: payload.orderId,
    message: "Payment verified successfully",
  };
}

/**
 * Create order - uses mock in dev mode
 */
export async function createOrder(
  payload: CreateOrderPayload
): Promise<{ orderId: string; razorpayOrderId: string; amount: number }> {
  if (DEV_MODE) {
    return mockCreateOrder(payload);
  }
  return createRazorpayOrder(payload);
}

/**
 * Verify payment - uses mock in dev mode
 */
export async function verifyPaymentSignature(
  payload: PaymentVerificationPayload
): Promise<{ success: boolean; orderId: string; message: string }> {
  if (DEV_MODE) {
    return mockVerifyPayment(payload);
  }
  return verifyPayment(payload);
}
