import { expect, test } from "@playwright/test";

test("drafts are listed and can be opened in dev", async ({ page }) => {
  await page.goto("/writing/");
  await page.getByRole("link", { name: "Unfinished" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Unfinished");
  await expect(page.getByAltText("A picture only the draft uses")).toHaveJSProperty("naturalWidth", 1);
});
