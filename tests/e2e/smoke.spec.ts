import { expect, test } from "@playwright/test";

/**
 * R-7.4: the only e2e suite. The server behind it runs with CMC unreachable, so
 * these assertions cover the degraded path judges will hit if the key or the
 * event allowance is gone.
 */

test("landing page introduces the product and offers one clear way in", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("One asset");
  const cta = page.getByRole("link", { name: /Open the live board/i }).first();
  await expect(cta).toBeVisible();
  await expect(cta).toHaveAttribute("href", "/board");
  // The proof numbers come from the snapshot, so they exist without a key.
  await expect(page.getByText("Assets with 2+ wrappers").first()).toBeVisible();
  await expect(page.getByText(/No divergence history|Snapshot fallback/).first()).toBeVisible();
});

test("board renders from the snapshot when CMC is unreachable", async ({ page }) => {
  await page.goto("/board");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("Same asset");
  await expect(page.getByText("Snapshot fallback").first()).toBeVisible();
  // 80 assets in the committed snapshot; the first row must be a real link.
  await expect(page.getByRole("link", { name: "GOLD" }).first()).toBeVisible();
  await expect(page.getByText("Assets with 2+ wrappers").first()).toBeVisible();
});

test("asset detail degrades to an explanation, not a blank chart", async ({ page }) => {
  await page.goto("/assets/gold");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("Gold");
  await expect(page.getByText("The wrappers").first()).toBeVisible();
  await expect(page.getByText(/No divergence history to show/)).toBeVisible();
});

test("no horizontal overflow at a 390px phone viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const path of ["/", "/board", "/assets/gold", "/issuers", "/methodology", "/evidence"]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `${path} overflows by ${overflow}px`).toBeLessThanOrEqual(1);
  }
});

test("unknown slugs return a 404 page", async ({ page }) => {
  const response = await page.goto("/assets/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("No such asset");
});

test("old board links keep working from a sort parameter", async ({ page }) => {
  await page.goto("/board?sort=spread&type=stock");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("Same asset");
  await expect(page.getByRole("link", { name: /SPREAD/i }).first()).toBeVisible();
});
