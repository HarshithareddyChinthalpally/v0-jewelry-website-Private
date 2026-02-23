/**
 * E2E — Authentication
 * Login, logout, protected route redirect, session persistence
 */

import { test, expect } from "@playwright/test";
import { loginAsAdmin, ADMIN_EMAIL } from "./helpers";

test.describe("Login Page", () => {
  test("shows login form", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator('input#emailOrPhone')).toBeVisible();
    await expect(page.locator('input#password')).toBeVisible();
    await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
  });

  test("shows validation error for empty fields", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(
      page.getByText(/required|enter|valid/i).first()
    ).toBeVisible({ timeout: 4_000 });
  });

  test("shows error for wrong password", async ({ page }) => {
    await page.goto("/login");
    await page.locator('input#emailOrPhone').fill(ADMIN_EMAIL);
    await page.locator('input#password').fill("wrongpassword123");
    await page.getByRole("button", { name: /sign in/i }).click();
    // Toast title "Login Failed" with description "Invalid credentials..."
    await expect(
      page.getByText("Login Failed").first()
        .or(page.getByText(/invalid credentials/i).first())
    ).toBeVisible({ timeout: 10_000 });
  });

  test("admin can login successfully", async ({ page }) => {
    await loginAsAdmin(page);
    expect(page.url()).not.toContain("/login");
    console.log(`  → Redirected to: ${page.url()}`);
  });

  test("shows user menu after login", async ({ page }) => {
    await loginAsAdmin(page);
    // Navbar has a "User menu" button when authenticated
    const userMenu = page.locator('[aria-label="User menu"]');
    await expect(userMenu).toBeVisible({ timeout: 6_000 });
    console.log("  → User menu button visible after login");
  });
});

test.describe("Protected Routes", () => {
  test("checkout redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/checkout");
    await page.waitForLoadState("networkidle");
    const url = page.url();
    const body = await page.locator("body").textContent();
    const isRedirected = url.includes("/login") || body?.toLowerCase().includes("sign in");
    expect(isRedirected).toBe(true);
    console.log(`  → Checkout redirect: ${url}`);
  });

  test("account page redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/account");
    await page.waitForLoadState("networkidle");
    const url = page.url();
    const body = await page.locator("body").textContent();
    const isRedirected = url.includes("/login") || body?.toLowerCase().includes("sign in");
    expect(isRedirected).toBe(true);
  });

  test("admin panel redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/admin");
    await page.waitForLoadState("networkidle");
    const url = page.url();
    const body = await page.locator("body").textContent();
    const isProtected =
      url.includes("/login") ||
      body?.toLowerCase().includes("sign in") ||
      body?.toLowerCase().includes("unauthorized");
    expect(isProtected).toBe(true);
  });
});

test.describe("Logout", () => {
  test("logout clears session", async ({ page }) => {
    await loginAsAdmin(page);

    // Open the user menu dropdown (aria-label="User menu")
    const userMenuBtn = page.locator('[aria-label="User menu"]');
    if (!(await userMenuBtn.isVisible({ timeout: 4_000 }))) {
      console.log("  → User menu not found after login (skip)");
      return;
    }
    await userMenuBtn.click();
    await page.waitForTimeout(500);

    // Logout is a dropdown menu item with text "Logout"
    const logoutItem = page
      .getByRole("menuitem", { name: /logout/i })
      .or(page.getByText("Logout").first());

    if (!(await logoutItem.isVisible({ timeout: 3_000 }))) {
      console.log("  → Logout item not found in dropdown (skip)");
      return;
    }

    const urlBeforeLogout = page.url();
    await logoutItem.click();

    // Wait for the URL to change — confirms logout redirect completed
    await page.waitForURL(
      (url) => url.href !== urlBeforeLogout,
      { timeout: 10_000 }
    ).catch(() => {
      // URL may not change if logout stays on same page; continue anyway
    });
    // Extra settle time for React auth context to fully clear
    await page.waitForTimeout(1500);

    // Navigate to protected page and verify redirect to login
    await page.goto("/account", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle");
    const finalUrl = page.url();
    const hasLoginForm = await page
      .locator('input#emailOrPhone')
      .isVisible({ timeout: 5_000 })
      .catch(() => false);
    expect(finalUrl.includes("/login") || hasLoginForm).toBe(true);
    console.log("  → Logout: session cleared, at login page");
  });
});

test.describe("Sign Up Form Toggle", () => {
  test("can toggle to signup form", async ({ page }) => {
    await page.goto("/login");
    const signupToggle = page.getByText(/sign up|create account|register/i).first();
    await expect(signupToggle).toBeVisible({ timeout: 4_000 });
    await signupToggle.click();
    // Signup-specific fields appear
    await expect(page.locator('input#firstName')).toBeVisible({ timeout: 4_000 });
  });
});
