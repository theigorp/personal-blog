import { expect, test } from "@playwright/test";

test("a reader gets from Home to the Writing index to an Article", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation").getByRole("link", { name: "Writing" }).click();
  await expect(page).toHaveURL("/writing/");
  await page.getByRole("link", { name: "Spring" }).click();
  await expect(page).toHaveURL("/writing/spring");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Spring");
});

test("a draft can't be opened", async ({ page }) => {
  expect((await page.goto("/writing/unfinished"))?.status()).toBe(404);
});
