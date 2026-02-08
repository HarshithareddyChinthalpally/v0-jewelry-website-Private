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
  email: string;
  otp: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (data: LoginData) => Promise<{ requiresOtp: boolean }>;
  signup: (data: SignupData) => Promise<void>;
  verifyOtp: (data: VerifyOtpData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

// ============================================================================
// API BASE URL
// ============================================================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1";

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
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    credentials: "include",
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      message: "An unexpected error occurred",
    }));
    throw new Error(error.message || error.detail || `HTTP error! status: ${response.status}`);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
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
    try {
      const response = await apiRequest<{ success: boolean; data: { user: User } }>("/auth/me");
      if (response.success && response.data?.user) {
        const u = response.data.user;
        setUser({
          id: u.id,
          email: u.email,
          name: u.firstName ? `${u.firstName} ${u.lastName || ""}`.trim() : u.email,
          firstName: u.firstName,
          lastName: u.lastName,
          phone: u.phone,
          isAdmin: u.isAdmin || false,
          createdAt: u.createdAt,
        });
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  }, []);

  /**
   * Initialize auth state on mount
   */
  useEffect(() => {
    const initAuth = async () => {
      setIsLoading(true);
      try {
        await refreshUser();
      } finally {
        setIsLoading(false);
      }
    };
    initAuth();
  }, [refreshUser]);

  /**
   * Login with email/phone and password
   */
  const login = async (data: LoginData): Promise<{ requiresOtp: boolean }> => {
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
      setUser({
        id: u.id,
        email: u.email,
        name: u.firstName ? `${u.firstName} ${u.lastName || ""}`.trim() : u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        phone: u.phone,
        isAdmin: u.isAdmin || false,
        createdAt: u.createdAt,
      });
    }

    return { requiresOtp: response.data?.requiresOtp || false };
  };

  /**
   * Register new user
   */
  const signup = async (data: SignupData): Promise<void> => {
    const identifier = data.emailOrPhone;
    const isEmail = identifier.includes("@");

    const response = await apiRequest<{ success: boolean; data: { user: User } }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email: isEmail ? identifier : undefined,
        phone: !isEmail ? identifier : undefined,
        first_name: data.firstName,
        last_name: data.lastName,
        password: data.password,
        confirm_password: data.password,
      }),
    });

    if (response.success && response.data?.user) {
      const u = response.data.user;
      setUser({
        id: u.id,
        email: u.email,
        name: `${u.firstName || data.firstName} ${u.lastName || data.lastName}`.trim(),
        firstName: u.firstName || data.firstName,
        lastName: u.lastName || data.lastName,
        phone: u.phone,
        isAdmin: false,
        createdAt: u.createdAt,
      });
    }
  };

  /**
   * Verify OTP for two-factor authentication
   */
  const verifyOtp = async (data: VerifyOtpData): Promise<void> => {
    const response = await apiRequest<{ success: boolean; data: { user: User } }>("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({
        email_or_phone: data.email,
        otp: data.otp,
      }),
    });

    if (response.success && response.data?.user) {
      const u = response.data.user;
      setUser({
        id: u.id,
        email: u.email,
        name: u.firstName ? `${u.firstName} ${u.lastName || ""}`.trim() : u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        phone: u.phone,
        isAdmin: u.isAdmin || false,
        createdAt: u.createdAt,
      });
    }
  };

  /**
   * Logout user
   */
  const logout = async (): Promise<void> => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // Ignore logout errors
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
