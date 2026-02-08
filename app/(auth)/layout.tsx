/**
 * Auth Layout Component
 * Wraps all authentication pages (login, register, reset password, etc.)
 * Redirects authenticated users away from auth pages
 */

"use client";

import React from "react";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { Loader2 } from "lucide-react";

/**
 * AuthLayout - Layout for authentication pages
 * Prevents authenticated users from accessing auth pages
 * @param children - Auth page content to render
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  // Redirect authenticated users to home page
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, isLoading, router]);

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Don't render auth pages for authenticated users
  if (isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
