"use client";

import React from "react"

/**
 * Protected Route Component
 * Wraps pages that require authentication or specific roles
 * Redirects unauthenticated users to login
 * Redirects non-admin users away from admin pages
 */

import { useEffect } from "react";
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
  const { isLoading, isAuthenticated, isAdmin } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Derive authorization synchronously — no extra render cycle or spinner flash
  // when auth state is already known (e.g. navigating between pages).
  const isAuthorized =
    !isLoading && isAuthenticated && (!requireAdmin || isAdmin);

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      const returnUrl = encodeURIComponent(pathname);
      router.replace(`${redirectTo}?returnUrl=${returnUrl}`);
      return;
    }

    if (requireAdmin && !isAdmin) {
      router.replace("/");
    }
  }, [isLoading, isAuthenticated, isAdmin, requireAdmin, router, pathname, redirectTo]);

  if (isLoading || !isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading...</p>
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
