import { test, expect } from "@playwright/test";

const stats = (page: import("@playwright/test").Page) =>
  page.evaluate(() => (window as unknown as { __MZ__?: Record<string, number> }).__MZ__ ?? null);

test("MK titanium preview captures + rotation check", async ({ page }) => {
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForFunction(() => (window as unknown as { __MZ__?: { form: number } }).__MZ__?.form === 1, null, { timeout: 25000 });
  const skip = page.getByRole("button", { name: "Skip intro" });
  if (await skip.isVisible().catch(() => false)) await skip.click();
  await page.waitForTimeout(1800);
  await page.screenshot({ path: "screenshots/mk-titanium-front.png" });
  const top = Number((await stats(page))?.rotationY ?? 0);

  await page.waitForTimeout(1100);
  const idle = Number((await stats(page))?.rotationY ?? 0);
  expect(idle - top).toBeGreaterThan(0.03);
  expect(idle - top).toBeLessThan(0.35);

  const h = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  // quarter-turn view of side profile + bevels via scroll dissolution check
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), 0);
  await page.evaluate(() => { (window as unknown as { __force?: number }).__force = 1; });
  await page.mouse.move(900, 400);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round(h * 0.08));
  await page.waitForTimeout(1600);
  await page.screenshot({ path: "screenshots/mk-titanium-rotated.png" });
  const mid = Number((await stats(page))?.rotationY ?? 0);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), h);
  await page.waitForTimeout(1600);
  const bot = Number((await stats(page))?.rotationY ?? 0);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(1600);
  const rev = Number((await stats(page))?.rotationY ?? 0);
  const s = await stats(page);
  console.log("ROT", JSON.stringify({ top, idle, mid, bot, rev }), "FPS", s?.fps, "frameMs", s?.frameMs, "tier", s?.tier, "dpr", s?.dpr);
  expect(Math.abs(bot - top)).toBeLessThan(1.2);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForTimeout(2500);
  await page.screenshot({ path: "screenshots/mk-titanium-mobile.png" });
  expect(errs).toEqual([]);
});
