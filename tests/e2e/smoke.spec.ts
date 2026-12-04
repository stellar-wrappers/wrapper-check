import { expect, test } from "@playwright/test";

// R-7.4: the only e2e test. Enable when the board renders from the snapshot.
test.fixme("board renders from snapshot with CMC mocked as down", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
