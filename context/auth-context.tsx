"use client";

/**
 * Authentication Context Provider
 *
 * SECURITY IMPLEMENTATION:
 * - Uses HTTP-only cookies for JWT storage (handled by backend)
 * - No sensitive data stored in localStorage
 * - CSRF protection via SameSite cookies
 * - Secure logout that clears server-side session
 */

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { logger } from "@/lib/logger";

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface User {
  id: string;
  email: string;
  name: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  isAdmin: boolean;
  createdAt?: string;
}

interface LoginData {
  emailOrPhone: string;
  password: string;
}

interface SignupData {
  firstName: string;
  lastName: string;
  emailOrPhone: string;
  password: string;
}

interface VerifyOtpData {
  emailOrPhone: string;
  otp: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (data: LoginData) => Promise<{ requiresOtp: boolean }>;
  signup: (data: SignupData) => Promise<{ requiresOtp: boolean; identifier: string }>;
  verifyOtp: (data: VerifyOtpData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

// ============================================================================
// API BASE URL
// ============================================================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1";

// Log the API URL on module load so it shows in Railway logs
logger.info("AUTH", `API Base URL configured: ${API_BASE_URL}`);

// ============================================================================
// CONTEXT CREATION
// ============================================================================

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ============================================================================
// API HELPER FUNCTIONS
// ============================================================================

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const method = options.method || "GET";
  logger.debug("AUTH-API", `${method} ${endpoint}`);

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      credentials: "include",
    });

    logger.info("AUTH-API", `${method} ${endpoint} -> ${response.status}`);

    if (!response.ok) {
      const errorBody = await response.text();
      logger.error("AUTH-API", `${method} ${endpoint} failed with status ${response.status}`, errorBody);

      let errorData;
      try {
        errorData = JSON.parse(errorBody);
      } catch {
        errorData = { message: "An unexpected error occurred" };
      }
      throw new Error(errorData.message || errorData.detail || `HTTP error! status: ${response.status}`);
    }

    if (response.status === 204) {
      return {} as T;
    }

    const data = await response.json();
    logger.debug("AUTH-API", `${method} ${endpoint} response received`, { success: data.success });
    return data;
  } catch (error) {
    if (error instanceof Error && error.message.includes("HTTP error")) {
      throw error; // Re-throw parsed API errors
    }
    logger.error("AUTH-API", `${method} ${endpoint} network/fetch error`, error);
    throw error;
  }
}

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const isAuthenticated = !!user;
  const isAdmin = user?.isAdmin ?? false;

  /**
   * Fetch current user from backend using HTTP-only cookie
   */
  const refreshUser = useCallback(async (): Promise<void> => {
    logger.info("AUTH", "Refreshing user session...");
    try {
      const response = await apiRequest<{ success: boolean; data: { user: User } }>("/auth/me");
      if (response.success && response.data?.user) {
        const u = response.data.user;
        const displayName = u.firstName ? `${u.firstName} ${u.lastName || ""}`.trim() : (u.email || u.phone || "User");
        setUser({
          id: u.id,
          email: u.email || "",
          name: displayName,
          firstName: u.firstName,
          lastName: u.lastName,
          phone: u.phone,
          isAdmin: u.isAdmin || false,
          createdAt: u.createdAt,
        });
        logger.info("AUTH", `User session restored: ${u.id} (${displayName})`);
      } else {
        logger.info("AUTH", "No active session found");
        setUser(null);
      }
    } catch (error) {
      logger.debug("AUTH", "Session check failed (user not logged in)", error);
      setUser(null);
    }
  }, []);

  /**
   * Initialize auth state on mount
   */
  useEffect(() => {
    const initAuth = async () => {
      logger.info("AUTH", "Initializing auth state...");
      setIsLoading(true);
      try {
        await refreshUser();
      } finally {
        setIsLoading(false);
        logger.info("AUTH", "Auth initialization complete");
      }
    };
    initAuth();
  }, [refreshUser]);

  /**
   * Login with email/phone and password
   */
  const login = async (data: LoginData): Promise<{ requiresOtp: boolean }> => {
    logger.info("AUTH", `Login attempt for: ${data.emailOrPhone}`);
    const response = await apiRequest<{ success: boolean; data: { user: User; requiresOtp?: boolean } }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          email_or_phone: data.emailOrPhone,
          password: data.password,
        }),
      }
    );

    if (response.success && response.data?.user && !response.data?.requiresOtp) {
      const u = response.data.user;
      const displayName = u.firstName ? `${u.firstName} ${u.lastName || ""}`.trim() : (u.email || u.phone || "User");
      setUser({
        id: u.id,
        email: u.email || "",
        name: displayName,
        firstName: u.firstName,
        lastName: u.lastName,
        phone: u.phone,
        isAdmin: u.isAdmin || false,
        createdAt: u.createdAt,
      });
      logger.info("AUTH", `Login successful: ${u.id} (${displayName})`);
    }

    if (response.data?.requiresOtp) {
      logger.info("AUTH", "Login requires OTP verification");
    }

    return { requiresOtp: response.data?.requiresOtp || false };
  };

  /**
   * Register new user
   */
  const signup = async (data: SignupData): Promise<{ requiresOtp: boolean; identifier: string }> => {
    const identifier = data.emailOrPhone;
    const isEmail = identifier.includes("@");
    logger.info("AUTH", `Signup attempt - type: ${isEmail ? "email" : "phone"}, name: ${data.firstName} ${data.lastName}`);

    const requestBody = {
      email: isEmail ? identifier : undefined,
      phone: !isEmail ? identifier : undefined,
      first_name: data.firstName,
      last_name: data.lastName,
      password: data.password,
      confirm_password: data.password,
    };
    logger.debug("AUTH", "Signup request body (redacted password)", {
      email: requestBody.email,
      phone: requestBody.phone,
      first_name: requestBody.first_name,
      last_name: requestBody.last_name,
    });

    const response = await apiRequest<{ success: boolean; data: { user: User; requiresOtp?: boolean; identifier?: string } }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(requestBody),
    });

    if (response.data?.requiresOtp) {
      logger.info("AUTH", `Signup successful, OTP verification required for: ${identifier}`);
      return { requiresOtp: true, identifier: response.data.identifier || identifier };
    }

    // Fallback: auto-login path (no OTP required)
    if (response.success && response.data?.user) {
      const u = response.data.user;
      setUser({
        id: u.id,
        email: u.email || "",
        name: `${u.firstName || data.firstName} ${u.lastName || data.lastName}`.trim(),
        firstName: u.firstName || data.firstName,
        lastName: u.lastName || data.lastName,
        phone: u.phone,
        isAdmin: false,
        createdAt: u.createdAt,
      });
      logger.info("AUTH", `Signup successful (auto-login): ${u.id}`);
    }

    return { requiresOtp: false, identifier };
  };

  /**
   * Verify OTP for two-factor authentication
   */
  const verifyOtp = async (data: VerifyOtpData): Promise<void> => {
    logger.info("AUTH", `OTP verification attempt for: ${data.emailOrPhone}`);
    const response = await apiRequest<{ success: boolean; data: { user: User } }>("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({
        email_or_phone: data.emailOrPhone,
        otp: data.otp,
      }),
    });

    if (response.success && response.data?.user) {
      const u = response.data.user;
      const displayName = u.firstName ? `${u.firstName} ${u.lastName || ""}`.trim() : (u.email || u.phone || "User");
      setUser({
        id: u.id,
        email: u.email || "",
        name: displayName,
        firstName: u.firstName,
        lastName: u.lastName,
        phone: u.phone,
        isAdmin: u.isAdmin || false,
        createdAt: u.createdAt,
      });
      logger.info("AUTH", `OTP verified, user authenticated: ${u.id}`);
    }
  };

  /**
   * Logout user
   */
  const logout = async (): Promise<void> => {
    logger.info("AUTH", `Logging out user: ${user?.id}`);
    try {
      await apiRequest("/auth/logout", { method: "POST" });
      logger.info("AUTH", "Logout API call successful");
    } catch (error) {
      logger.warn("AUTH", "Logout API call failed (clearing local state anyway)", error);
    } finally {
      setUser(null);
      router.push("/");
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    isAdmin,
    login,
    signup,
    verifyOtp,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ============================================================================
// CUSTOM HOOK
// ============================================================================

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
