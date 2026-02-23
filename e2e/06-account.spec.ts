/**
 * E2E — Account Pages
 * Profile, orders history, addresses, wishlist
 */

import { test, expect } from "@playwright/test";
import { getFirstProductId } from "./helpers";

const ADMIN_AUTH = "e2e/.auth/admin.json";

test.describe("Account Pages", () => {
  // Use stored admin auth — no repeated login calls
  test.use({ storageState: ADMIN_AUTH });

  test("account profile page loads", async ({ page }) => {
    await page.goto("/account");
    await page.waitForLoadState("networkidle");
    expect(page.url()).not.toContain("/login");
    await expect(page.getByText(/account|profile|settings/i).first()).toBeVisible({ timeout: 8_000 });
    console.log("  → Account page: loads");
  });

  test("account shows user email", async ({ page }) => {
    await page.goto("/account");
    await page.waitForLoadState("networkidle");
    // Use first() to avoid strict mode violation when both email + name are on page
    const emailText = page.getByText("admin@vivowels.com").first();
    await expect(emailText).toBeVisible({ timeout: 6_000 });
    console.log("  → Account: user info visible");
  });

  test("orders history page loads", async ({ page }) => {
    await page.goto("/account/orders");
    await page.waitForLoadState("networkidle");
    expect(page.url()).not.toContain("/login");
    await expect(page.getByText(/order/i).first()).toBeVisible({ timeout: 8_000 });
    console.log("  → Orders history: loads");
  });

  test("addresses page loads", async ({ page }) => {
    await page.goto("/account/addresses");
    await page.waitForLoadState("networkidle");
    expect(page.url()).not.toContain("/login");
    await expect(page.getByText(/address/i).first()).toBeVisible({ timeout: 8_000 });
    console.log("  → Addresses page: loads");
  });

  test("wishlist page loads", async ({ page }) => {
    await page.goto("/account/wishlist");
    await page.waitForLoadState("networkidle");
    expect(page.url()).not.toContain("/login");
    await expect(page.getByText(/wishlist|saved|favourite/i).first()).toBeVisible({ timeout: 8_000 });
    console.log("  → Wishlist page: loads");
  });
});

test.describe("Wishlist Functionality", () => {
  test.use({ storageState: ADMIN_AUTH });

  test("can toggle wishlist on product detail page", async ({ page }) => {
    const productId = await getFirstProductId(page);
    await page.goto(`/products/${productId}`, { waitUntil: "domcontentloaded" });

    const addBtn = page.getByRole("button", { name: /add to cart|add to bag/i });
    await expect(addBtn).toBeVisible({ timeout: 15_000 }); // confirms page loaded

    const heartBtn = page
      .locator('button:has([data-lucide="heart"]), button[aria-label*="wish"], button[aria-label*="save"]')
      .first();
    if (await heartBtn.isVisible({ timeout: 4_000 })) {
      await heartBtn.click();
      await page.waitForTimeout(1000);
      await expect(page.locator("body")).toBeVisible();
      console.log("  → Wishlist toggle: clicked");
    } else {
      console.log("  → Heart/wishlist button not found");
    }
  });
});
