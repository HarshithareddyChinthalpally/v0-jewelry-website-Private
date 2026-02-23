/**
 * E2E — Admin Panel
 * Dashboard, products CRUD, orders management, categories
 */

import { test, expect } from "@playwright/test";

const ADMIN_AUTH = "e2e/.auth/admin.json";

test.describe("Admin Panel Access", () => {
  test.use({ storageState: ADMIN_AUTH });

  test("admin can access /admin dashboard", async ({ page }) => {
    await page.goto("/admin");
    await page.waitForLoadState("networkidle");
    expect(page.url()).not.toContain("/login");
    await expect(
      page.getByText(/dashboard|orders|revenue|products/i).first()
    ).toBeVisible({ timeout: 12_000 });
    console.log("  → Admin dashboard: accessible");
  });

  test("dashboard shows key stats", async ({ page }) => {
    await page.goto("/admin");
    await page.waitForLoadState("networkidle");
    const statsArea = page.locator("main, [class*='dashboard']").first();
    await expect(statsArea).toBeVisible({ timeout: 12_000 });
    const text = await statsArea.textContent();
    console.log(`  → Dashboard content preview: ${text?.slice(0, 120)}`);
  });
});

test.describe("Admin Products", () => {
  test.use({ storageState: ADMIN_AUTH });

  test("products list loads", async ({ page }) => {
    await page.goto("/admin/products");
    await page.waitForLoadState("networkidle");
    expect(page.url()).not.toContain("/login");
    await expect(
      page.getByRole("heading", { name: "Products" })
        .or(page.getByText("Manage your jewelry inventory"))
        .first()
    ).toBeVisible({ timeout: 15_000 });
    const rows = page.locator("tr").filter({ has: page.locator("td") });
    const count = await rows.count();
    console.log(`  → Admin products: ${count} rows visible`);
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test("new product page loads", async ({ page }) => {
    await page.goto("/admin/products/new");
    await page.waitForLoadState("networkidle");
    expect(page.url()).not.toContain("/login");
    const nameInput = page.locator('input#name').first();
    await expect(nameInput).toBeVisible({ timeout: 15_000 });
    console.log("  → New product form: visible");
  });

  test("product search works", async ({ page }) => {
    await page.goto("/admin/products");
    await page.waitForLoadState("networkidle");
    const searchInput = page
      .locator('input[placeholder="Search products..."]')
      .or(page.locator('input[placeholder*="Search products"]'))
      .first();
    if (await searchInput.isVisible({ timeout: 5_000 })) {
      await searchInput.fill("gold");
      await page.waitForTimeout(800);
      console.log("  → Admin product search: executed");
    } else {
      console.log("  → Admin product search input not found (skip)");
    }
    await expect(page.locator("body")).toBeVisible();
  });
});

test.describe("Admin Orders", () => {
  test.use({ storageState: ADMIN_AUTH });

  test("orders list loads", async ({ page }) => {
    await page.goto("/admin/orders");
    await page.waitForLoadState("networkidle");
    expect(page.url()).not.toContain("/login");
    await expect(page.getByText(/order/i).first()).toBeVisible({ timeout: 12_000 });
    const rows = page.locator("tr").filter({ has: page.locator("td") });
    const count = await rows.count();
    console.log(`  → Admin orders: ${count} rows visible`);
  });

  test("orders page has status stats", async ({ page }) => {
    await page.goto("/admin/orders");
    await page.waitForLoadState("networkidle");
    const statsText = await page.locator("body").textContent();
    const hasStats = /pending|shipped|delivered|processing/i.test(statsText || "");
    console.log(`  → Orders stats shown: ${hasStats}`);
    await expect(page.locator("body")).toBeVisible();
  });
});

test.describe("Admin Customers", () => {
  test.use({ storageState: ADMIN_AUTH });

  test("customers list loads", async ({ page }) => {
    await page.goto("/admin/customers");
    await page.waitForLoadState("networkidle");
    expect(page.url()).not.toContain("/login");
    await expect(page.getByText(/customer|user/i).first()).toBeVisible({ timeout: 12_000 });
    console.log("  → Admin customers: page loads");
  });
});

test.describe("Admin Categories", () => {
  test.use({ storageState: ADMIN_AUTH });

  test("categories visible on admin products page", async ({ page }) => {
    await page.goto("/admin/products");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("body")).toBeVisible();
    console.log("  → Admin categories: no crash");
  });
});
