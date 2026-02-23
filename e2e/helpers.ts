import { Page, expect } from "@playwright/test";

export const ADMIN_EMAIL = "admin@vivowels.com";
export const ADMIN_PASS = "ChangeThisPassword123!";
export const API = "http://localhost:8000/api/v1";

/** Login via UI and wait for redirect to home */
export async function loginAsAdmin(page: Page) {
  await page.goto("/login");
  await page.locator('input#emailOrPhone').fill(ADMIN_EMAIL);
  await page.locator('input#password').fill(ADMIN_PASS);
  await page.getByRole("button", { name: /sign in/i }).click();
  // Wait for redirect away from /login
  await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 30_000 });
}

/** Get the first product ID from the API */
export async function getFirstProductId(page: Page): Promise<string> {
  const resp = await page.request.get(`${API}/products?page=1&page_size=1`);
  const body = await resp.json();
  return body.data.products[0].id;
}

/** Wait for a toast notification containing text */
export async function waitForToast(page: Page, text: string | RegExp) {
  await expect(
    page.locator('[data-sonner-toast], [role="status"], .toast, [id^="toast"]').filter({ hasText: text })
  ).toBeVisible({ timeout: 6_000 });
}
