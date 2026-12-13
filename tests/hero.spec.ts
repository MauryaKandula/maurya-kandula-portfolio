import { test, expect, type Page } from "@playwright/test";

const errors: string[] = [];
function watch(page: Page) {
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push(`[${m.type()}] ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`[pageerror] ${e.message}`));
}
const stats = (page: Page) => page.evaluate(() => (window as unknown as { __MZ__?: Record<string, unknown> }).__MZ__ ?? null);

test.describe("immersive desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("renders, reacts to pointer/click/scroll", async ({ page }) => {
    watch(page);
    await page.goto("/");
    await expect(page.locator(".stage canvas")).toBeVisible();
    await page.waitForFunction(() => (window as unknown as { __MZ__?: { form: number } }).__MZ__?.form !== undefined, null, { timeout: 20000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: "screenshots/01-intro-forming.png" });
    await page.waitForTimeout(4500);
    await page.screenshot({ path: "screenshots/02-hero-idle.png" });

    // real pointer movement: fast sweep injects fluid
    await page.mouse.move(300, 500);
    for (let i = 0; i <= 40; i++) await page.mouse.move(300 + i * 22, 500 - Math.sin(i / 5) * 160, { steps: 1 }), await page.waitForTimeout(12);
    await page.screenshot({ path: "screenshots/03-pointer-fluid.png" });

    // click impulse on the sculpture
    await page.mouse.click(1050, 430);
    await page.waitForTimeout(350);
    await page.screenshot({ path: "screenshots/04-click-ripple.png" });

    // headline text distortion under fast pointer sweep
    for (let i = 0; i <= 30; i++) await page.mouse.move(150 + i * 30, 700, { steps: 1 }), await page.waitForTimeout(10);
    await page.screenshot({ path: "screenshots/05-text-distortion.png" });

    // scroll
    await page.mouse.wheel(0, 900); await page.waitForTimeout(900);
    await page.screenshot({ path: "screenshots/06-scroll-work.png" });
    await page.mouse.wheel(0, 1800); await page.waitForTimeout(1200);
    await page.screenshot({ path: "screenshots/07-scroll-end.png" });

    const s = await stats(page);
    console.log("STATS", JSON.stringify(s));
    expect(s).not.toBeNull();
  });

  test("identity and links present", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("MAURYA KANDULA");
    for (const name of ["Selected Work", "Resume", "GitHub", "Contact"]) {
      await expect(page.getByRole("link", { name, exact: true }).first()).toBeVisible();
    }
    await expect(page.getByText("Software Engineering \u00b7 Full-Stack Development \u00b7 Applied AI")).toBeVisible();
  });

  test("engineer mode is canvas-free and keyboard reachable", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Engineer Mode/ }).click();
    await expect(page.locator("canvas")).toHaveCount(0);
    await page.screenshot({ path: "screenshots/08-engineer-mode.png" });
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toBeVisible();
    await page.getByRole("button", { name: /Engineer Mode/ }).click(); // restore
    await page.evaluate(() => localStorage.removeItem("mz-mode"));
  });
});

test.describe("reduced motion", () => {
  test.use({ viewport: { width: 1440, height: 900 }, colorScheme: "dark", reducedMotion: "reduce" });
  test("renders a calm static scene", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".stage canvas")).toBeVisible();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: "screenshots/09-reduced-motion.png" });
    const a = await page.locator("canvas").screenshot();
    await page.waitForTimeout(800);
    const b = await page.locator("canvas").screenshot();
    expect(a.equals(b)).toBe(true); // frozen: no continuous advection
  });
});

test.describe("mobile touch", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  test("responsive hero + tap ripple", async ({ page }) => {
    watch(page);
    await page.goto("/");
    await page.waitForFunction(() => (window as unknown as { __MZ__?: unknown }).__MZ__ !== undefined, null, { timeout: 20000 });
    await page.waitForTimeout(5500);
    await page.screenshot({ path: "screenshots/10-mobile-hero.png" });
    await page.touchscreen.tap(200, 300);
    await page.waitForTimeout(400);
    await page.screenshot({ path: "screenshots/11-mobile-tap.png" });
    const ow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(ow).toBeLessThanOrEqual(1);
    console.log("MOBILE STATS", JSON.stringify(await stats(page)));
  });
});

test("no console errors during session", async () => {
  const bad = errors.filter((e) => !/favicon|Download the React DevTools|THREE.Clock/.test(e));
  console.log("CONSOLE:", JSON.stringify(bad));
  expect(bad).toEqual([]);
});
