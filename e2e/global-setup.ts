/**
 * Global setup — logs in as admin once and saves auth state.
 * Subsequent tests reuse cookies instead of calling login each time.
 */

import { chromium, FullConfig } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

const ADMIN_EMAIL = "admin@vivowels.com";
const ADMIN_PASS = "ChangeThisPassword123!";
const AUTH_FILE = path.join(__dirname, ".auth/admin.json");

async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0].use.baseURL || "http://localhost:3000";

  // Ensure .auth dir exists
  const authDir = path.dirname(AUTH_FILE);
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log("[global-setup] Logging in as admin...");
  await page.goto(`${baseURL}/login`);
  await page.locator('input#emailOrPhone').fill(ADMIN_EMAIL);
  await page.locator('input#password').fill(ADMIN_PASS);
  await page.getByRole("button", { name: /sign in/i }).click();

  // Wait up to 30s for login to complete
  await page.waitForURL((url) => !url.pathname.includes("/login"), {
    timeout: 30_000,
  });
  console.log(`[global-setup] Logged in. Current URL: ${page.url()}`);

  // Save auth state (cookies + localStorage) to file
  await context.storageState({ path: AUTH_FILE });
  console.log(`[global-setup] Auth state saved to ${AUTH_FILE}`);

  // Pre-warm the product detail page route so Next.js compiles it now,
  // not during the first test that needs it (compilation can take 30-90s in dev mode).
  try {
    const apiBase = "http://localhost:8000/api/v1";
    const resp = await page.request.get(`${apiBase}/products?page=1&page_size=1`);
    const body = await resp.json();
    const productId = body?.data?.products?.[0]?.id;
    if (productId) {
      console.log(`[global-setup] Pre-warming product detail page (id: ${productId})...`);
      // Use "load" (not "domcontentloaded") so the full JS bundle is compiled,
      // served, and cached by the Next.js dev server before any test runs.
      // domcontentloaded fires before bundle download completes; subsequent
      // test browser contexts would still trigger recompilation.
      await page.goto(`${baseURL}/products/${productId}`, {
        waitUntil: "load",
        timeout: 300_000, // 5 min — large budget for initial cold compilation
      });
      console.log("[global-setup] Product page warmed up.");
    }
  } catch (e) {
    console.warn("[global-setup] Product page pre-warm failed (non-fatal):", e);
  }

  await browser.close();
}

export default globalSetup;
