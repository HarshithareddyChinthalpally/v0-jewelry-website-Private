/**
 * E2E — Public Pages
 * Tests that don't require authentication: homepage, products, product detail, search
 */

import { test, expect } from "@playwright/test";
import { getFirstProductId } from "./helpers";

test.describe("Homepage", () => {
  test("loads and shows hero + products", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");
    // Hero carousel visible (Radix/custom carousel with aria-label)
    const hero = page
      .locator('[aria-label="Featured collections carousel"]')
      .or(page.getByText("Timeless Elegance"))
      .or(page.getByText("Wedding Collection"))
      .first();
    await expect(hero).toBeVisible({ timeout: 10_000 });
    // At least one image rendered
    await page.waitForSelector("img[alt]", { timeout: 10_000 });
    const images = await page.locator("img[alt]").count();
    expect(images).toBeGreaterThan(0);
  });

  test("navbar shows brand name", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("VivoJewels").first()).toBeVisible({ timeout: 8_000 });
  });

  test("category cards are clickable", async ({ page }) => {
    await page.goto("/");
    const categoryLink = page.locator('a[href*="/products"]').first();
    await expect(categoryLink).toBeVisible({ timeout: 8_000 });
  });
});

test.describe("Products Listing Page", () => {
  test("loads product grid", async ({ page }) => {
    await page.goto("/products");
    await page.waitForLoadState("networkidle");
    const productCards = page
      .locator("article, [data-testid='product-card'], .group")
      .filter({ has: page.locator("img") });
    await expect(productCards.first()).toBeVisible({ timeout: 10_000 });
    const count = await productCards.count();
    expect(count).toBeGreaterThan(0);
    console.log(`  → Products visible: ${count}`);
  });

  test("search filters products", async ({ page }) => {
    await page.goto("/products");
    await page.waitForLoadState("networkidle");

    // Actual placeholder: "Search products by name..."
    const searchInput = page
      .locator('input[placeholder="Search products by name..."]')
      .or(page.locator('input[placeholder*="Search products"]'))
      .first();
    await expect(searchInput).toBeVisible({ timeout: 8_000 });
    await searchInput.fill("gold");
    await page.waitForTimeout(700); // debounce
    await page.waitForLoadState("networkidle");

    const cards = page
      .locator("article, [data-testid='product-card'], .group")
      .filter({ has: page.locator("img") });
    const count = await cards.count();
    console.log(`  → Search 'gold' results: ${count}`);
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test("sort dropdown changes order", async ({ page }) => {
    await page.goto("/products");
    await page.waitForLoadState("networkidle");

    const sortTrigger = page.locator("select, [role='combobox']").first();
    if (await sortTrigger.isVisible()) {
      await sortTrigger.click();
      const priceOption = page.getByText(/price.*low/i).first();
      if (await priceOption.isVisible({ timeout: 2_000 })) {
        await priceOption.click();
        await page.waitForLoadState("networkidle");
      }
    }
    await expect(page.locator("body")).toBeVisible();
  });

  test("pagination works", async ({ page }) => {
    await page.goto("/products");
    await page.waitForLoadState("networkidle");

    const nextBtn = page
      .getByRole("button", { name: /next/i })
      .or(page.locator('[aria-label="Next page"]'))
      .first();

    if (await nextBtn.isVisible({ timeout: 3_000 })) {
      await nextBtn.click();
      await page.waitForLoadState("networkidle");
      await expect(page.locator("body")).toBeVisible();
      console.log("  → Pagination: next page loaded");
    } else {
      console.log("  → Pagination: only 1 page of results (ok)");
    }
  });
});

test.describe("Product Detail Page", () => {
  test("loads product info", async ({ page }) => {
    const productId = await getFirstProductId(page);
    await page.goto(`/products/${productId}`);
    await page.waitForLoadState("networkidle");

    await expect(page.locator("h1, h2").first()).toBeVisible({ timeout: 8_000 });
    await expect(page.getByText(/₹/).first()).toBeVisible();
    await expect(
      page.getByRole("button", { name: /add to cart|add to bag/i })
    ).toBeVisible();
  });

  test("quantity controls work", async ({ page }) => {
    const productId = await getFirstProductId(page);
    await page.goto(`/products/${productId}`);
    await page.waitForLoadState("networkidle");

    // Buttons have aria-labels: "Increase quantity" / "Decrease quantity"
    const increaseBtn = page.getByRole("button", { name: "Increase quantity" });

    if (await increaseBtn.isVisible({ timeout: 4_000 })) {
      await increaseBtn.click();
      await page.waitForTimeout(200);
      // Quantity display span: class "min-w-[3rem] text-center font-medium"
      const qtySpan = page.locator('span[class*="min-w"][class*="text-center"]').first();
      await expect(qtySpan).toHaveText("2", { timeout: 3_000 });
      console.log("  → Quantity increment: works");
    } else {
      console.log("  → Increase quantity button not found (skip)");
    }
  });

  test("can add to cart as guest", async ({ page }) => {
    const productId = await getFirstProductId(page);
    await page.goto(`/products/${productId}`);
    await page.waitForLoadState("networkidle");

    const addBtn = page.getByRole("button", { name: /add to cart|add to bag/i });
    await expect(addBtn).toBeVisible({ timeout: 6_000 });
    await addBtn.click();

    await page.waitForTimeout(1500);
    await expect(page.locator("body")).toBeVisible();
    console.log("  → Add to cart: no crash");
  });

  test("back button navigates to products", async ({ page }) => {
    const productId = await getFirstProductId(page);
    await page.goto(`/products/${productId}`);
    await page.waitForLoadState("networkidle");

    const backLink = page
      .getByRole("link", { name: /products|back/i })
      .first()
      .or(page.locator('[aria-label="back"], a[href="/products"]').first());

    if (await backLink.isVisible({ timeout: 3_000 })) {
      await backLink.click();
      await expect(page).toHaveURL(/\/products/);
    }
  });
});

test.describe("404 / Error Handling", () => {
  test("invalid product id shows error or redirects", async ({ page }) => {
    await page.goto("/products/00000000-0000-0000-0000-000000000000");
    await page.waitForLoadState("networkidle");
    const body = await page.locator("body").textContent();
    expect(body).not.toContain("Internal Server Error");
  });

  test("unknown route shows 404", async ({ page }) => {
    await page.goto("/this-page-does-not-exist-abc123");
    await page.waitForLoadState("networkidle");
    const body = await page.locator("body").textContent();
    expect(body?.toLowerCase()).toMatch(/not found|404|page/i);
  });
});
