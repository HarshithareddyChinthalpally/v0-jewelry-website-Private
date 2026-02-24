import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ============================================================================
// CLOUDINARY URL HELPERS
// ============================================================================

/**
 * Inject Cloudinary transformation parameters into a Cloudinary image URL.
 * Non-Cloudinary URLs are returned unchanged.
 *
 * @param url     - Original image URL
 * @param transforms - Cloudinary transformation string, e.g. "w_1920,h_1080,c_fill,q_auto:best,f_auto"
 */
export function cloudinaryTransform(url: string | undefined | null, transforms: string): string {
  if (!url) return "/placeholder.svg";
  if (!url.includes("res.cloudinary.com")) return url;
  // Insert transformations right after "/upload/"
  return url.replace("/upload/", `/upload/${transforms}/`);
}

/** Full-screen hero slide: 1920×1080, crop to fill, best quality, auto format */
export function heroImageUrl(url: string | undefined | null): string {
  return cloudinaryTransform(url, "w_1920,h_1080,c_fill,q_auto:best,f_auto");
}

/** Category card portrait: 600×800, crop to fill, auto quality & format */
export function categoryImageUrl(url: string | undefined | null): string {
  return cloudinaryTransform(url, "w_600,h_800,c_fill,q_auto,f_auto");
}

/** Product thumbnail: 600×600, crop to fill, auto quality & format */
export function productImageUrl(url: string | undefined | null): string {
  return cloudinaryTransform(url, "w_600,h_600,c_fill,q_auto,f_auto");
}
