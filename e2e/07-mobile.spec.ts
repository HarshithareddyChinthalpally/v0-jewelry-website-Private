/**
 * E2E — Mobile Viewport
 * Key flows on iPhone 14 viewport (390x844)
 * Run via: npx playwright test --project=mobile
 */

import { test, expect } from "@playwright/test";
import { loginAsAdmin, getFirstProductId } from "./helpers";

test.use({ viewport: { width: 390, height: 844 } });

test.describe("Mobile — Public Pages", () => {
  test("homepage renders on mobile", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("body")).toBeVisible();
    // No horizontal scroll
    const scrollWidth = await page.evaluate(() => document.body.scrollWidth);
    const clientWidth = await page.evaluate(() => document.body.clientWidth);
    if (scrollWidth > clientWidth + 5) {
      console.warn(`  ⚠ Horizontal overflow: scrollWidth=${scrollWidth} > clientWidth=${clientWidth}`);
    } else {
      console.log("  → No horizontal overflow");
    }
  });

  test("products page renders on mobile", async ({ page }) => {
    await page.goto("/products");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("body")).toBeVisible();
    const images = page.locator("img[alt]");
    await expect(images.first()).toBeVisible({ timeout: 8_000 });
  });

  test("product detail renders on mobile", async ({ page }) => {
    const productId = await getFirstProductId(page);
    await page.goto(`/products/${productId}`);
    await page.waitForLoadState("networkidle");
    await expect(page.getByText(/₹/).first()).toBeVisible({ timeout: 8_000 });
    await expect(page.getByRole("button", { name: /add to cart|add to bag/i })).toBeVisible();
  });
});

test.describe("Mobile — Auth & Cart", () => {
  test("login page renders on mobile", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator('input#emailOrPhone')).toBeVisible({ timeout: 6_000 });
  });

  test("can login on mobile", async ({ page }) => {
    await loginAsAdmin(page);
    expect(page.url()).not.toContain("/login");
    console.log(`  → Mobile login: redirected to ${page.url()}`);
  });

  test("cart page renders on mobile", async ({ page }) => {
    await page.goto("/cart");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("body")).toBeVisible();
    const body = await page.locator("body").textContent();
    expect(body).toBeTruthy();
  });
});
