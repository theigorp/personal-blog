import { expect, test, type Page } from "@playwright/test";

const lightPaper = "rgb(248, 245, 239)";
const darkPaper = "rgb(25, 22, 18)";

const card = (page: Page) => page.getByTestId("card");
const cord = (page: Page) => page.getByRole("button", { name: "The lamp cord is broken" });

/** How many animations are running on an element or inside it: `once` ones that end, and `looping` ones. */
const animations = (page: Page, testId: string) =>
  page.getByTestId(testId).evaluate((element) => {
    const running = element
      .getAnimations({ subtree: true })
      .filter((animation) => animation instanceof CSSAnimation && animation.playState === "running");
    const looping = running.filter((animation) => animation.effect?.getTiming().iterations === Infinity).length;
    return { once: running.length - looping, looping };
  });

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
  expect(await animations(page, "card")).toEqual({ once: 1, looping: 0 });
  await expect.poll(() => animations(page, "card")).toEqual({ once: 0, looping: 0 });
  await card(page).hover();
  expect(await animations(page, "card")).toEqual({ once: 1, looping: 0 });
});

test("the snapped cord dangles, and jolts and sparks each time it is clicked", async ({ page }) => {
  await page.goto("/500");
  expect(await animations(page, "cord")).toEqual({ once: 0, looping: 2 });
  for (let click = 0; click < 2; click++) {
    await cord(page).click();
    expect((await animations(page, "cord")).once).toBe(2);
    await expect.poll(async () => (await animations(page, "cord")).once).toBe(0);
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

test("fits a phone, with the nav on one line, even with a Projects link", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/500");
  // The site has no Projects yet, so the link is added here.
  await page.getByRole("link", { name: "Writing" }).evaluate((writing) => {
    const projects = writing.cloneNode() as HTMLElement;
    projects.textContent = "Projects";
    writing.after(projects);
  });
  const name = page.getByRole("link", { name: "Igor Pavkovic" });
  expect(await name.evaluate((link) => link.scrollWidth - link.clientWidth)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  const tops = await page
    .getByRole("banner")
    .getByRole("link")
    .evaluateAll((links) => links.map((link) => link.getBoundingClientRect()).map(({ y, height }) => y + height / 2));
  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(2);
});
