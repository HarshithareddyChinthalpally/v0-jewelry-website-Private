"use client";

/**
 * Global Error Boundary
 * Catches unhandled errors in the root layout tree.
 * Next.js App Router requires this to be a Client Component.
 */

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, sans-serif",
          background: "#faf9f7",
          color: "#1a1614",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          textAlign: "center",
          padding: "2rem",
        }}
      >
        <div>
          <h1 style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>
            Something went wrong
          </h1>
          <p style={{ color: "#6b7280", marginBottom: "2rem", maxWidth: "36rem" }}>
            An unexpected error occurred. Our team has been notified.
            {error.digest && (
              <span style={{ display: "block", fontSize: "0.75rem", marginTop: "0.5rem" }}>
                Error ID: {error.digest}
              </span>
            )}
          </p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
            <button
              onClick={reset}
              style={{
                padding: "0.75rem 1.5rem",
                background: "#1a1614",
                color: "#fff",
                border: "none",
                borderRadius: "0.375rem",
                cursor: "pointer",
                fontSize: "1rem",
              }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{
                padding: "0.75rem 1.5rem",
                background: "transparent",
                color: "#1a1614",
                border: "1px solid #d1d5db",
                borderRadius: "0.375rem",
                textDecoration: "none",
                fontSize: "1rem",
              }}
            >
              Go home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
