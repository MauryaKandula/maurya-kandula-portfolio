import { test, expect } from "@playwright/test";

test("MK remains framed across chapters and supports direct manipulation", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "Skip intro", exact: true }).click();
  const control = page.getByRole("button", { name: "MK sculpture", exact: true });
  await expect(control).toBeVisible();
  await page.waitForTimeout(1200);
  const initial = await page.evaluate(() => Number(window.__MZ__?.rotationY));
  const box = (await control.boundingBox())!;
  let held = false;
  for (const f of [0.15, 0.3, 0.7, 0.85]) {
    await page.mouse.move(box.x + box.width * f, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.waitForTimeout(100);
    held = await page.evaluate(() => !!(window.__MZ__?.sculpture as { held: boolean })?.held);
    if (held) break;
    await page.mouse.up();
  }
  expect(held).toBe(true);
  const pulse = page.locator(".pulse-cursor");
  await page.mouse.move(box.x + box.width * 0.9 + 140, box.y + box.height * 0.4, { steps: 12 });
  await expect(pulse).toHaveAttribute("data-mark", "rotate");
  await expect(control).toHaveCSS("cursor", "none");
  await expect.poll(() => page.evaluate(() => Number(window.__MZ__?.liquid))).toBeGreaterThan(0.1);
  await page.waitForTimeout(350);
  expect(Math.abs(await page.evaluate(() => Number(window.__MZ__?.rotationY)) - initial)).toBeGreaterThan(0.5);
  await page.mouse.up();
  await expect(control).not.toHaveAttribute("data-held");
  await expect(pulse).toHaveAttribute("data-pulse", "release");
  await control.press("Home");
  const flow = () => page.evaluate(() => Number(window.__MZ__?.liquid));
  await page.evaluate(() => window.scrollBy({ top: 360, behavior: "instant" }));
  await expect.poll(flow).toBeGreaterThan(0.75);
  await page.waitForFunction(() => Number(window.__MZ__?.liquid) < 0.55);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(flow).toBeGreaterThan(0.75);
  await expect.poll(flow).toBeLessThan(0.01);
  await page.screenshot({ path: "screenshots/tmp/v10-desktop.png" });
  for (const id of ["descent", "current", "work", "lab-preview", "frontier", "contact"]) {
    await page.locator("#" + id).evaluate(el => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.15, behavior: "instant" }));
    await page.waitForTimeout(1400);
    const r = (await control.boundingBox())!;
    expect(r.x).toBeGreaterThanOrEqual(0);
    expect(r.y).toBeGreaterThan(55);
    expect(r.x + r.width).toBeLessThan(1440);
    expect(r.y + r.height).toBeLessThan(900);
  }
  console.log("OCEAN", await page.evaluate(() => window.__MZ__));
  await page.screenshot({ path: "screenshots/tmp/v10-signal.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "screenshots/tmp/v10-mobile.png" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.setViewportSize({ width: 2560, height: 1080 });
  await page.waitForTimeout(800);
  const ultra = (await control.boundingBox())!;
  expect(ultra.x + ultra.width).toBeLessThan(2560);
  expect(errors).toEqual([]);
});
