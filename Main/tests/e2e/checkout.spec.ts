import { test, expect } from "@playwright/test";

test("guest skips splash, adds item, applies coupon, reaches checkout", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(1100);
  await page.getByText(/Tap anywhere to enter/i).click();
  await page.getByRole("button", { name: /Add to cart/i }).first().click();
  await page.getByPlaceholder(/Enter coupon code/i).fill("SATISH10");
  await page.getByRole("button", { name: /Apply/i }).click();
  await page.getByRole("button", { name: /Proceed to Checkout/i }).click();
  await expect(page).toHaveURL(/checkout/);
});
