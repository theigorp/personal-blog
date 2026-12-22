import { expect, test, type Page } from "@playwright/test";

const lightPaper = "rgb(248, 245, 239)";
const darkPaper = "rgb(25, 22, 18)";

const card = (page: Page) => page.getByTestId("card");
const cord = (page: Page) => page.getByRole("button", { name: "The lamp cord is broken" });

/** Names of the animations running on an element or inside it. */
const animations = (page: Page, testId: string) =>
  page
    .getByTestId(testId)
    .evaluate((element) =>
      element
        .getAnimations({ subtree: true })
        .filter((animation) => animation.playState === "running")
        .map((animation) => (animation as CSSAnimation).animationName),
    );

test("follows the system Theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/500");
  await expect(page.locator("body")).toHaveCSS("background-color", lightPaper);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("body")).toHaveCSS("background-color", darkPaper);
});

for (const [stored, system, paper] of [
  ["dark", "light", darkPaper],
  ["light", "dark", lightPaper],
] as const) {
  test(`a stored ${stored} Theme wins over a ${system} system`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: system });
    await page.addInitScript((theme) => localStorage.setItem("theme", theme), stored);
    await page.goto("/500");
    await expect(page.locator("body")).toHaveCSS("background-color", paper);
  });
}

test("the card swings on load, and again on hover", async ({ page }) => {
  await page.goto("/500");
  expect(await animations(page, "card")).toEqual(["settle"]);
  await expect.poll(() => animations(page, "card")).toEqual([]);
  await card(page).hover();
  expect(await animations(page, "card")).toEqual(["nudge"]);
});

test("the snapped cord dangles, and jolts and sparks each time it is clicked", async ({ page }) => {
  await page.goto("/500");
  expect(await animations(page, "cord")).toEqual(["dangle", "spark"]);
  for (let click = 0; click < 2; click++) {
    await cord(page).click();
    expect(await animations(page, "cord")).toEqual(expect.arrayContaining(["jolt", "zap"]));
    await expect.poll(() => animations(page, "cord")).not.toContain("jolt");
  }
  await expect(page.getByText("still broken")).toBeVisible();
});

test("nothing moves under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/500");
  await card(page).hover();
  await cord(page).click();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test("fits a phone, with the nav on one line", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/500");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  const tops = await page
    .getByRole("banner")
    .getByRole("link")
    .evaluateAll((links) => links.map((link) => link.getBoundingClientRect()).map(({ y, height }) => y + height / 2));
  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(2);
});
