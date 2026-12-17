import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
  [2560, 1080],
] as const;

test.describe("V12 ABYSS INFINITY — MK absorption, XERO OS, horizontal exhibition & responsive sweep", () => {
  test("MK fluid absorption, full dissolution, exact restoration & interrupted reversal", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const skip = page.getByRole("button", { name: "Skip intro", exact: true });
    if (await skip.isVisible().catch(() => false)) await skip.click();
    await page.waitForFunction(() => Number(window.__MZ__?.form) === 1, null, { timeout: 20000 });
    await page.waitForTimeout(800);

    // 0% Solid state
    const solid = await page.evaluate(() => window.__MZ__);
    expect(Number(solid?.liquid ?? 1)).toBeLessThan(0.05);
    expect(solid?.meshVisible).toBe(true);
    await page.screenshot({ path: "screenshots/tmp/v12-absorb-0-solid.png" });

    // Trigger rapid downward scroll -> mid & full dissolution
    await page.evaluate(() => window.scrollBy({ top: 520, behavior: "instant" }));
    await page.waitForTimeout(110);
    await page.screenshot({ path: "screenshots/tmp/v12-absorb-mid.png" });
    await page.evaluate(() => window.scrollBy({ top: 520, behavior: "instant" }));
    await expect.poll(() => page.evaluate(() => Number(window.__MZ__?.liquid ?? 0))).toBeGreaterThan(0.75);
    await page.screenshot({ path: "screenshots/tmp/v12-absorb-full.png" });

    // Wait for scroll stop -> reconstruction -> exact solid restoration
    await expect.poll(() => page.evaluate(() => Number(window.__MZ__?.liquid ?? 1)), { timeout: 6000 }).toBeLessThan(0.04);
    const restored = await page.evaluate(() => window.__MZ__);
    expect(restored?.meshVisible).toBe(true);
    await page.screenshot({ path: "screenshots/tmp/v12-absorb-restored.png" });

    // Interrupted scroll reversal (down -> immediate up -> settle)
    await page.evaluate(() => window.scrollBy({ top: 460, behavior: "instant" }));
    await page.waitForTimeout(160);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(() => page.evaluate(() => Number(window.__MZ__?.liquid ?? 1)), { timeout: 6000 }).toBeLessThan(0.04);
    expect(errors).toEqual([]);
  });

  test("XERO OS starts early, traces planned architecture, and Flagships horizontal rail works", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const skip = page.getByRole("button", { name: "Skip intro", exact: true });
    if (await skip.isVisible().catch(() => false)) await skip.click();
    await page.waitForTimeout(500);

    const xeroTop = await page.locator("#xero-os").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    expect(xeroTop).toBeLessThan(1650);

    await page.locator("#xero-os").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: /Inspect CPU spike/ }).click();
    await page.getByRole("button", { name: /Permission Decision/ }).click();
    await expect(page.locator(".xero-inspector")).toContainText("Polkit");
    await page.screenshot({ path: "screenshots/tmp/v12-xero-os.png" });

    // Horizontal exhibition navigation
    const flag = page.locator("#work .flagships");
    await flag.scrollIntoViewIfNeeded();
    await flag.getByRole("button", { name: "Next flagship" }).click();
    await expect(flag.locator(".flag-nav")).toContainText("02 / 06");
    await flag.getByRole("tab", { name: "Show DeepGuard" }).click();
    await expect(flag.locator(".flag-nav")).toContainText("04 / 06");
    await page.screenshot({ path: "screenshots/tmp/v12-exhibition.png" });

    // Final signal capture
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1600);
    await page.screenshot({ path: "screenshots/tmp/v12-signal.png" });
  });

  test("responsive sweep across 360px-2560px with compact mobile height & Ask Maurya clearance", async ({ page }) => {
    for (const [w, h] of VIEWPORTS) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("/");
      await page.waitForTimeout(350);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect.soft(overflow, `Horizontal overflow at ${w}x${h}`).toBeLessThanOrEqual(1);
    }

    // Focused mobile checks at 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const skip = page.getByRole("button", { name: "Skip intro", exact: true });
    if (await skip.isVisible().catch(() => false)) await skip.click();
    await page.waitForTimeout(800);
    const mobileMetrics = await page.evaluate(() => {
      const totalH = document.documentElement.scrollHeight;
      const xeroTop = (document.getElementById("xero-os")?.getBoundingClientRect().top ?? 9999) + window.scrollY;
      const fab = document.querySelector(".ask-fab")?.getBoundingClientRect();
      const cta = document.querySelector(".hero-cta")?.getBoundingClientRect();
      const overlapsCta = !!(fab && cta && !(fab.right < cta.left || fab.left > cta.right || fab.bottom < cta.top || fab.top > cta.bottom));
      return { totalH, xeroTop, overlapsCta };
    });
    console.log("MOBILE_METRICS", JSON.stringify(mobileMetrics));
    expect(mobileMetrics.totalH).toBeLessThan(11500);
    expect(mobileMetrics.xeroTop).toBeLessThan(1650);
    expect(mobileMetrics.overlapsCta).toBe(false);
    await page.screenshot({ path: "screenshots/tmp/v12-mobile-hero.png" });
    await page.locator("#xero-os").scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await page.screenshot({ path: "screenshots/tmp/v12-mobile-xero.png" });
  });
});
