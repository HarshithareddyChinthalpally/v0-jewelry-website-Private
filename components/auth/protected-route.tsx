"use client";

import React from "react"

/**
 * Protected Route Component
 * Wraps pages that require authentication or specific roles
 * Redirects unauthenticated users to login
 * Redirects non-admin users away from admin pages
 */

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** Require admin role */
  requireAdmin?: boolean;
  /** Custom redirect path for unauthenticated users */
  redirectTo?: string;
}

export function ProtectedRoute({
  children,
  requireAdmin = false,
  redirectTo = "/login",
}: ProtectedRouteProps) {
  const { user, isLoading, isAuthenticated, isAdmin } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    // Wait for auth state to load
    if (isLoading) return;

    // Not authenticated - redirect to login
    if (!isAuthenticated) {
      // Store intended destination for redirect after login
      const returnUrl = encodeURIComponent(pathname);
      router.replace(`${redirectTo}?returnUrl=${returnUrl}`);
      return;
    }

    // Requires admin but user is not admin
    if (requireAdmin && !isAdmin) {
      router.replace("/");
      return;
    }

    // User is authorized
    setIsAuthorized(true);
  }, [isLoading, isAuthenticated, isAdmin, requireAdmin, router, pathname, redirectTo]);

  // Show loading spinner while checking auth
  if (isLoading || !isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            {isLoading ? "Loading..." : "Checking authorization..."}
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

/**
 * Hook to check if current user can access admin features
 * Use this for conditional rendering of admin-only UI elements
 */
export function useAdminAccess(): {
  canAccess: boolean;
  isLoading: boolean;
} {
  const { isAdmin, isLoading } = useAuth();
  return {
    canAccess: isAdmin,
    isLoading,
  };
}
