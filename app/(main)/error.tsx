"use client";

/**
 * Route-level Error Boundary for main shop pages.
 * Shown when a page inside (main) throws during render or data fetch.
 * Has access to Navbar/Footer from the parent layout.
 */

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log to your error monitoring service here (e.g. Sentry)
    console.error("[page-error]", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-50 mb-6">
        <AlertTriangle className="w-8 h-8 text-red-500" />
      </div>

      <h1 className="text-2xl font-semibold mb-2">Something went wrong</h1>
      <p className="text-muted-foreground mb-2 max-w-md">
        An unexpected error occurred while loading this page.
      </p>
      {error.digest && (
        <p className="text-xs text-muted-foreground mb-6">
          Error ID: {error.digest}
        </p>
      )}

      <div className="flex gap-3">
        <Button onClick={reset} variant="default" className="gap-2">
          <RefreshCw className="w-4 h-4" />
          Try again
        </Button>
        <Button asChild variant="outline" className="gap-2">
          <Link href="/">
            <Home className="w-4 h-4" />
            Go home
          </Link>
        </Button>
      </div>
    </div>
  );
}
