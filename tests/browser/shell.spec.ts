import { expect, test, type Page } from "@playwright/test";

const lightPaper = "rgb(248, 245, 239)";
const darkPaper = "rgb(25, 22, 18)";

const cord = (page: Page) => page.getByRole("button", { name: "Lamp cord" });
const expectPaper = (page: Page, color: string) => expect(page.locator("body")).toHaveCSS("background-color", color);

async function cordCenter(page: Page) {
  const box = (await cord(page).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function drag(page: Page, distance: number) {
  const { x, y } = await cordCenter(page);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + distance, { steps: 5 });
  await page.mouse.up();
}

const cordAnimations = (page: Page) =>
  cord(page).evaluate(
    (button) =>
      button.getAnimations({ subtree: true }).filter((animation) => animation instanceof CSSAnimation).length,
  );

test.use({ colorScheme: "light" });

test("a first visit follows the system Theme, also when it changes", async ({ page }) => {
  await page.goto("/");
  await expectPaper(page, lightPaper);
  await page.emulateMedia({ colorScheme: "dark" });
  await expectPaper(page, darkPaper);
});

for (const [stored, system] of [
  ["dark", "light"],
  ["light", "dark"],
] as const) {
  test(`a stored ${stored} Theme is set before a ${system} system's page has anything to paint`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: system });
    await page.addInitScript((theme) => {
      localStorage.setItem("theme", theme);
      new MutationObserver((_, observer) => {
        if (!document.body) return;
        observer.disconnect();
        Object.assign(window, { schemeAtBody: document.documentElement.style.colorScheme });
      }).observe(document, { childList: true, subtree: true });
    }, stored);
    await page.goto("/");
    expect(await page.evaluate(() => (window as { schemeAtBody?: string }).schemeAtBody)).toBe(stored);
    await expectPaper(page, stored === "dark" ? darkPaper : lightPaper);
  });
}

test("dragging the cord down switches the Theme, and dragging it again switches back", async ({ page }) => {
  await page.goto("/");
  await drag(page, 28);
  await expectPaper(page, darkPaper);
  await drag(page, 60);
  await expectPaper(page, lightPaper);
});

test("a drag shorter than 28px does nothing", async ({ page }) => {
  await page.goto("/");
  await drag(page, 27);
  await expectPaper(page, lightPaper);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test("a click alone does nothing", async ({ page }) => {
  await page.goto("/");
  await cord(page).click();
  await cord(page).dblclick();
  await expectPaper(page, lightPaper);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

for (const key of ["ArrowDown", "Enter", "Space"]) {
  test(`${key} on the focused cord switches the Theme`, async ({ page }) => {
    await page.goto("/");
    await cord(page).focus();
    await page.keyboard.press(key);
    await expectPaper(page, darkPaper);
    await page.keyboard.press(key);
    await expectPaper(page, lightPaper);
  });
}

test("holding a key down switches the Theme only once", async ({ page }) => {
  await page.goto("/");
  await cord(page).focus();
  for (const key of ["ArrowDown", "Enter"]) {
    const before = await page.evaluate(() => localStorage.getItem("theme"));
    for (let press = 0; press < 4; press++) await page.keyboard.down(key);
    await page.keyboard.up(key);
    expect(await page.evaluate(() => localStorage.getItem("theme")), key).toBe(before === "dark" ? "light" : "dark");
  }
});

test("the choice lasts across pages, visits and the Back button", async ({ page, context }) => {
  await page.goto("/");
  await page.getByRole("navigation").getByRole("link", { name: "Writing" }).click();
  await expect(page).toHaveURL("/writing/");
  await drag(page, 40);
  await expectPaper(page, darkPaper);
  await page.goBack();
  await expectPaper(page, darkPaper);
  const nextVisit = await context.newPage();
  await nextVisit.goto("/writing/spring");
  await expectPaper(nextVisit, darkPaper);
});

test("a page restored by the Back button shows the stored Theme at once, without fading to it", async ({ page }) => {
  await page.goto("/");
  // Playwright's browser reloads on Back, so the restore is simulated.
  const paper = await page.evaluate(() => {
    localStorage.setItem("theme", "dark");
    dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
    return getComputedStyle(document.body).backgroundColor;
  });
  expect(paper).toBe(darkPaper);
});

test("the header and footer line up with the 500 page's header on a wide screen", async ({ page }) => {
  const nameLeft = async () => (await page.getByRole("link", { name: "Igor Pavkovic" }).boundingBox())!.x;
  await page.goto("/500");
  const left = await nameLeft();
  await page.goto("/");
  expect(await nameLeft()).toBe(left);
  expect((await page.getByText("©").boundingBox())!.x).toBe(left);
});

test("the Theme still switches when storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    });
  });
  await page.goto("/");
  await drag(page, 40);
  await expectPaper(page, darkPaper);
});

test("hover and focus tease the cord and show the hint", async ({ page }) => {
  await page.goto("/");
  const hint = page.getByText("pull me");
  await expect(hint).toHaveCSS("opacity", "0");
  expect(await cordAnimations(page)).toBe(0);
  await cord(page).hover();
  await expect(hint).toHaveCSS("opacity", "1");
  expect(await cordAnimations(page)).toBe(1);
  await page.mouse.move(0, 400);
  await expect(hint).toHaveCSS("opacity", "0");
  await page.keyboard.press("Tab");
  await cord(page).focus();
  await expect(hint).toHaveCSS("opacity", "1");
  expect(await cordAnimations(page)).toBe(1);
});

test("nothing moves by itself under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await cord(page).hover();
  await drag(page, 40);
  await expectPaper(page, darkPaper);
  await expect(page.getByText("pull me")).toHaveCSS("opacity", "1");
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test("only the current page's link is marked and underlined", async ({ page }) => {
  const writing = page.getByRole("navigation").getByRole("link", { name: "Writing" });
  const marked = page.locator("[aria-current]");
  await page.goto("/writing/");
  await expect(marked).toHaveCount(1);
  await expect(writing).toHaveAttribute("aria-current", "page");
  await expect(writing).toHaveCSS("text-decoration-color", "rgb(31, 27, 22)");
  for (const path of ["/", "/writing/spring"]) {
    await page.goto(path);
    await expect(writing).toHaveCSS("text-decoration-color", "rgba(0, 0, 0, 0)");
    await expect(marked).toHaveCount(0);
  }
});

test("keyboard focus is visible on every link and on the cord", async ({ page }) => {
  await page.goto("/");
  const count = await page.locator("a, button").count();
  for (let i = 0; i < count; i++) {
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toHaveCSS("outline-style", "solid");
  }
});

test("every font comes from this site", async ({ page, baseURL }) => {
  const origins = new Set<string>();
  page.on("request", (request) => origins.add(new URL(request.url()).origin));
  await page.goto("/writing/spring");
  await cord(page).hover();
  await page.locator("article").evaluate((article) => article.append(document.createElement("code")));
  await page.locator("article code").evaluate((code) => (code.textContent = "code"));
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...new Set([...document.fonts].filter((font) => font.status === "loaded").map((font) => font.family))]
          .map((family) => family.replaceAll('"', "").replace(" Variable", ""))
          .sort(),
      ),
    )
    .toEqual(["JetBrains Mono", "Literata", "Nanum Pen Script", "Schibsted Grotesk"]);
  expect([...origins]).toEqual([baseURL]);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true });

  for (const width of [320, 360]) {
    test(`the header fits a ${width}px screen, even with a Projects link`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.goto("/");
      // The site has no Projects yet, so the link is added here.
      await page.getByRole("navigation").getByRole("link", { name: "Writing" }).evaluate((writing) => {
        const projects = writing.cloneNode() as HTMLElement;
        projects.textContent = "Projects";
        writing.after(projects);
      });
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const controls = await page
        .getByRole("banner")
        .locator("a, button")
        .evaluateAll((elements) =>
          elements.map((element) => {
            const { top, bottom, left, right } = element.getBoundingClientRect();
            if (element.matches("button")) return { top, bottom, left, right };
            // Text can stick out of its link's box, so its own edges count.
            const range = document.createRange();
            range.selectNodeContents(element);
            const text = range.getBoundingClientRect();
            return { top, bottom, left: Math.min(left, text.left), right: Math.max(right, text.right) };
          }),
        );
      expect(controls).toHaveLength(5);
      expect(new Set(controls.slice(0, 4).map(({ top }) => top)).size).toBe(1);
      expect(controls[4].top).toBeLessThan(controls[0].bottom);
      expect(controls[0].left).toBeGreaterThanOrEqual(16);
      controls.slice(1).forEach(({ left }, i) => expect(left).toBeGreaterThanOrEqual(controls[i].right));
      expect(controls[4].right).toBeLessThanOrEqual(width);
    });
  }

  test("header and footer controls are at least 40px in both directions", async ({ page }) => {
    await page.goto("/");
    for (const control of await page.locator("header, footer").locator("a, button").all()) {
      const box = (await control.boundingBox())!;
      expect(Math.min(box.width, box.height), await control.innerText()).toBeGreaterThanOrEqual(40);
    }
  });

  test("the cord can be dragged by touch, and a tap does nothing", async ({ page }) => {
    await page.goto("/");
    await cord(page).tap();
    await expectPaper(page, lightPaper);
    const { x, y } = await cordCenter(page);
    const touch = await page.context().newCDPSession(page);
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (const distance of [10, 20, 30, 40]) {
      await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + distance }] });
    }
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expectPaper(page, darkPaper);
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });
});
