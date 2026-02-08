/**
 * Frontend Logger Utility
 *
 * Provides structured logging that works in both:
 * - Browser console (client-side) - visible in browser DevTools
 * - Node.js stdout (server-side/SSR) - visible in Railway logs and terminal
 *
 * All logs include timestamps and prefixes for easy filtering in Railway dashboard.
 */

const isDev = process.env.NODE_ENV === "development";

type LogLevel = "DEBUG" | "INFO" | "WARN" | "ERROR";

function formatMessage(level: LogLevel, tag: string, message: string, data?: unknown): string {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level}] [${tag}]`;
  if (data !== undefined) {
    return `${prefix} ${message} | ${JSON.stringify(data)}`;
  }
  return `${prefix} ${message}`;
}

export const logger = {
  debug(tag: string, message: string, data?: unknown) {
    if (isDev) {
      console.debug(formatMessage("DEBUG", tag, message, data));
    }
  },

  info(tag: string, message: string, data?: unknown) {
    console.log(formatMessage("INFO", tag, message, data));
  },

  warn(tag: string, message: string, data?: unknown) {
    console.warn(formatMessage("WARN", tag, message, data));
  },

  error(tag: string, message: string, error?: unknown) {
    const errorDetails =
      error instanceof Error
        ? { message: error.message, stack: error.stack }
        : error;
    console.error(formatMessage("ERROR", tag, message, errorDetails));
  },

  /** Log an API request/response for debugging */
  api(method: string, url: string, status?: number, error?: unknown) {
    if (error) {
      const errorMsg =
        error instanceof Error ? error.message : String(error);
      console.error(
        formatMessage("ERROR", "API", `${method} ${url} -> FAILED: ${errorMsg}`)
      );
    } else {
      console.log(
        formatMessage("INFO", "API", `${method} ${url} -> ${status || "OK"}`)
      );
    }
  },
};
