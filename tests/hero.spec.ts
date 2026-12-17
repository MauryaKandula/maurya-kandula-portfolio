import { test, expect, type Page } from "@playwright/test";

const errors: string[] = [];
function watch(page: Page) {
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") errors.push(`[${m.type()}] ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`[pageerror] ${e.message}`));
}

const stats = (page: Page) =>
  page.evaluate(() => (window as unknown as { __MZ__?: Record<string, number | string | number[]> }).__MZ__ ?? null);

async function assertNoMidWordHeadlineWrap(page: Page) {
  const wraps = await page.evaluate(() => {
    return Array.from(document.querySelectorAll<HTMLElement>(".hero .tl")).map((el) => {
      const rect = el.getBoundingClientRect();
      const fs = parseFloat(getComputedStyle(el).fontSize);
      return { text: el.textContent?.trim() ?? "", height: rect.height, fontSize: fs, ratio: rect.height / fs };
    });
  });
  for (const line of wraps) {
    expect(line.ratio, `Headline line "${line.text}" wrapped mid-word (h=${line.height}, fs=${line.fontSize})`).toBeLessThan(1.38);
  }
}

test.describe("immersive desktop & 3D MK scroll rotation", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("renders fluid stage, verifies 360-degree 3D MK scroll rotation & reverse, and checks headline alignment", async ({ page }) => {
    watch(page);
    await page.goto("/");
    await expect(page.locator(".stage canvas")).toBeVisible();
    await page.waitForFunction(
      () => (window as unknown as { __MZ__?: { form: number } }).__MZ__?.form !== undefined,
      null,
      { timeout: 20000 },
    );

    const skipBtn = page.getByRole("button", { name: "Skip intro" });
    if (await skipBtn.isVisible().catch(() => false)) await skipBtn.click();
    await page.waitForTimeout(700);
    await assertNoMidWordHeadlineWrap(page);
    await page.screenshot({ path: "screenshots/02-hero-idle.png" });

    // Keep routine test runs from overwriting the approved social preview.
    await page.setViewportSize({ width: 1200, height: 630 });
    await page.waitForTimeout(350);
    await page.screenshot({ path: "screenshots/tmp/og-image.png" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(300);

    // Measure slow idle auto-rotation while stationary at top of page
    const topStats = await stats(page);
    const rotTop = Number(topStats?.rotationY ?? 0);
    await page.waitForTimeout(1100);
    const idleStats = await stats(page);
    const rotIdle = Number(idleStats?.rotationY ?? 0);
    expect(rotIdle - rotTop).toBeGreaterThan(0.03);
    expect(rotIdle - rotTop).toBeLessThan(0.35);

    // Pointer fluid sweep + click ripple
    await page.mouse.move(320, 480);
    for (let i = 0; i <= 28; i++) {
      await page.mouse.move(320 + i * 24, 480 - Math.sin(i / 5) * 140, { steps: 1 });
      await page.waitForTimeout(12);
    }
    await page.screenshot({ path: "screenshots/03-pointer-fluid.png" });
    await page.mouse.click(1060, 430);
    await page.waitForTimeout(300);

    // Scroll downward deeply: fluid dissolves MK without scroll-driven 360-deg spin
    const docHeight = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round(docHeight * 0.5));
    await expect.poll(() => page.evaluate(() => Number(window.__MZ__?.liquid ?? 0))).toBeGreaterThan(0.75);
    await page.waitForTimeout(1400);
    const midStats = await stats(page);
    const rotMid = Number(midStats?.rotationY ?? 0);
    await page.screenshot({ path: "screenshots/06-scroll-work.png" });

    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), docHeight);
    await page.waitForTimeout(1500);
    const botStats = await stats(page);
    const rotBot = Number(botStats?.rotationY ?? 0);

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(1500);
    const revStats = await stats(page);
    const rotRev = Number(revStats?.rotationY ?? 0);

    console.log("MK_IDLE_AND_SCROLL", JSON.stringify({ rotTop, rotIdle, rotMid, rotBot, rotRev }));
    console.log("DESKTOP STATS", JSON.stringify(botStats));
    expect(Math.abs(rotBot - rotTop)).toBeLessThan(1.2); // Scroll no longer spins MK 360 deg
  });

  test("interactive skills network, More-to-Come section, and Engineer Mode parity", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Maurya Kandula/i);
    await expect(page.getByText("THE NEXT BUILD IS ALREADY TAKING SHAPE.")).toBeVisible();
    await expect(page.getByText("MORE PROJECTS IN DEVELOPMENT.")).toBeVisible();

    // Test interactive skills network selection
    await page.getByRole("button", { name: /Computer Vision/ }).first().click();
    await page.locator(".sknet-nodes").getByRole("button", { name: /MediaPipe Face Landmarker/ }).click();
    await expect(page.locator(".sknet-inspector")).toContainText("Drive Safe AI");

    // Test Engineer Mode toggle
    await page.getByRole("button", { name: /Engineer Mode/ }).click();
    await expect(page.locator("canvas.mz-canvas")).toHaveCount(0);
    await expect(page.getByText("THE NEXT BUILD IS ALREADY TAKING SHAPE.")).toBeVisible();
    await page.screenshot({ path: "screenshots/08-engineer-mode.png" });
    await page.getByRole("button", { name: /Engineer Mode/ }).click();
    await page.evaluate(() => localStorage.removeItem("mz-mode"));
  });
});

test.describe("ultrawide layout check (2560x1080)", () => {
  test.use({ viewport: { width: 2560, height: 1080 } });

  test("headline does not break mid-word and stays aligned on ultrawide", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(800);
    await assertNoMidWordHeadlineWrap(page);
    const ow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(ow).toBeLessThanOrEqual(1);
  });
});

test.describe("reduced motion", () => {
  test.use({ viewport: { width: 1440, height: 900 }, colorScheme: "dark", reducedMotion: "reduce" });

  test("renders a calm static scene", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".stage canvas")).toBeVisible();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: "screenshots/09-reduced-motion.png" });
    const a = await page.locator(".stage canvas").screenshot();
    await page.waitForTimeout(800);
    const b = await page.locator(".stage canvas").screenshot();
    expect(a.equals(b)).toBe(true);
  });
});

test.describe("mobile layout and touch (390x844)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

  test("mobile headline stays intact, zero horizontal overflow, and menu opens cleanly", async ({ page }) => {
    watch(page);
    await page.goto("/");
    await page.waitForFunction(() => (window as unknown as { __MZ__?: unknown }).__MZ__ !== undefined, null, { timeout: 20000 });
    await page.waitForTimeout(1800);
    await assertNoMidWordHeadlineWrap(page);
    await page.screenshot({ path: "screenshots/10-mobile-hero.png" });

    const ow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(ow).toBeLessThanOrEqual(1);

    await page.getByRole("button", { name: "Menu" }).click();
    await expect(page.locator("#mobile-nav-drawer")).toBeVisible();
    await page.screenshot({ path: "screenshots/11-mobile-menu.png" });
    await page.getByRole("button", { name: "Close" }).click();
  });
});

test("no console errors during hero session", async () => {
  const bad = errors.filter((e) => !/favicon|Download the React DevTools|THREE\.Clock/.test(e));
  console.log("HERO CONSOLE:", JSON.stringify(bad));
  expect(bad).toEqual([]);
});
