"use client";

/**
 * Authentication Context Provider
 * 
 * SECURITY IMPLEMENTATION:
 * - Uses HTTP-only cookies for JWT storage (handled by backend)
 * - No sensitive data stored in localStorage
 * - CSRF protection via SameSite cookies
 * - Auto-refresh of user session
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

interface ApiError {
  message: string;
  code?: string;
}

// ============================================================================
// API BASE URL & DEV MODE
// ============================================================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

/** 
 * DEV_MODE: Set to true to use localStorage mock auth
 * Set to false when backend is ready
 */
const DEV_MODE = true;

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
    // IMPORTANT: Include credentials for HTTP-only cookies
    credentials: "include",
  });

  if (!response.ok) {
    const error: ApiError = await response.json().catch(() => ({
      message: "An unexpected error occurred",
    }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================

// ============================================================================
// MOCK AUTH HELPERS (DEV MODE ONLY)
// ============================================================================

const MOCK_STORAGE_KEY = "vivojewels_mock_user";

function getMockUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(MOCK_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function setMockUser(user: User | null): void {
  if (typeof window === "undefined") return;
  if (user) {
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(MOCK_STORAGE_KEY);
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
   * Fetch current user
   * DEV_MODE: Uses localStorage
   * PRODUCTION: Uses HTTP-only cookie via API
   */
  const refreshUser = useCallback(async (): Promise<void> => {
    if (DEV_MODE) {
      setUser(getMockUser());
      return;
    }
    
    try {
      const userData = await apiRequest<User>("/auth/me");
      setUser(userData);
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
   * Login with email and password
   */
  const login = async (data: LoginData): Promise<{ requiresOtp: boolean }> => {
    if (DEV_MODE) {
      // Mock login - accept any credentials
      const identifier = data.emailOrPhone;
      const isEmail = identifier.includes("@");
      const mockUser: User = {
        id: "mock-user-1",
        email: isEmail ? identifier : `${identifier}@phone.local`,
        name: isEmail ? identifier.split("@")[0] : identifier,
        firstName: isEmail ? identifier.split("@")[0] : "User",
        lastName: "Demo",
        phone: isEmail ? "9876543210" : identifier,
        isAdmin: identifier.includes("admin"),
        createdAt: new Date().toISOString(),
      };
      setMockUser(mockUser);
      setUser(mockUser);
      return { requiresOtp: false };
    }

    const response = await apiRequest<{ user: User; requiresOtp: boolean }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );

    if (!response.requiresOtp) {
      setUser(response.user);
    }

    return { requiresOtp: response.requiresOtp };
  };

  /**
   * Register new user
   */
  const signup = async (data: SignupData): Promise<void> => {
    if (DEV_MODE) {
      // Mock signup
      const identifier = data.emailOrPhone;
      const isEmail = identifier.includes("@");
      const mockUser: User = {
        id: `mock-user-${Date.now()}`,
        email: isEmail ? identifier : `${identifier}@phone.local`,
        name: `${data.firstName} ${data.lastName}`,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: isEmail ? "9876543210" : identifier,
        isAdmin: false,
        createdAt: new Date().toISOString(),
      };
      setMockUser(mockUser);
      setUser(mockUser);
      return;
    }

    const response = await apiRequest<{ user: User }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(data),
    });

    setUser(response.user);
  };

  /**
   * Verify OTP for two-factor authentication
   */
  const verifyOtp = async (data: VerifyOtpData): Promise<void> => {
    if (DEV_MODE) {
      // Mock OTP verification - accept any OTP
      const mockUser: User = {
        id: "mock-user-otp",
        email: data.email,
        name: data.email.split("@")[0],
        isAdmin: false,
        createdAt: new Date().toISOString(),
      };
      setMockUser(mockUser);
      setUser(mockUser);
      return;
    }

    const response = await apiRequest<{ user: User }>("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify(data),
    });

    setUser(response.user);
  };

  /**
   * Logout user
   */
  const logout = async (): Promise<void> => {
    if (DEV_MODE) {
      setMockUser(null);
      setUser(null);
      router.push("/");
      return;
    }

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
