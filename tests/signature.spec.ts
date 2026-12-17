import { test, expect } from "@playwright/test";

test("pulse, opt-in audio, local mix and silent mode switch", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem("mz-auto", "0");
    let meter: AnalyserNode | undefined;
    const counts = { opened: 0, closed: 0, voices: 0, get peak() {
      if (!meter) return 0;
      const samples = new Float32Array(meter.fftSize);
      meter.getFloatTimeDomainData(samples);
      return Math.max(...samples.map(Math.abs));
    } };
    Object.assign(window, { counts });
    window.AudioContext = class extends AudioContext {
      constructor() { super(); counts.opened++; }
      override createGain() {
        const gain = super.createGain();
        // Observe the master bus without changing its destination.
        if (!meter) { meter = this.createAnalyser(); gain.connect(meter); }
        return gain;
      }
      override createOscillator() { counts.voices++; return super.createOscillator(); }
      override close() { counts.closed++; return super.close(); }
    };
  });
  const read = () => page.evaluate(() => (window as unknown as {
    counts: { opened: number; voices: number; closed: number; peak: number }
  }).counts);
  await page.goto("/");
  await expect(page.locator(".stage canvas")).toBeVisible();
  await page.mouse.move(300, 400);
  await expect(page.locator(".pulse-cursor b")).toBeVisible();
  await expect(page.locator(".pulse-cursor b")).toHaveCSS("width", "5px");
  await page.getByRole("button", { name: /Sound settings/ }).click();
  const panel = page.getByRole("dialog", { name: "Sound" });
  expect((await read()).opened).toBe(0);
  await panel.getByLabel("Music volume").fill("20");
  await panel.getByRole("button", { name: "Sound off" }).click();
  await expect.poll(async () => (await read()).voices).toBeGreaterThan(10);
  await expect.poll(async () => (await read()).peak).toBeGreaterThan(0.001);
  await panel.getByLabel("Effects", { exact: true }).uncheck();
  await panel.getByLabel("Music", { exact: true }).uncheck();
  await expect.poll(async () => (await read()).peak).toBeLessThan(0.0001);
  await panel.getByLabel("Music", { exact: true }).check();
  await expect.poll(async () => (await read()).peak).toBeGreaterThan(0.001);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Engineer Mode" }).click();
  await expect.poll(async () => (await read()).closed).toBe(1);
  await expect(page.locator(".pulse-cursor")).toHaveCount(0);
  await page.getByRole("button", { name: "Sound settings, sound off" }).click();
  await expect(panel.getByLabel("Music volume")).toHaveValue("20");
  await expect(panel.getByLabel("Effects", { exact: true })).not.toBeChecked();
  expect(errors).toEqual([]);
});

test("keyboard search, traceable architecture, contact and notices", async ({ page }) => {
  await page.goto("/?mode=engineer");
  await expect(page.locator(".engineer")).toBeVisible();
  await page.keyboard.press("Control+k");
  const field = page.getByRole("searchbox");
  await field.fill("> open Xero");
  await field.press("Enter");
  await expect(page).toHaveURL(/\/work\/xero\/?$/);
  await page.locator(".arch-inspector button").nth(1).click();
  await expect(page.locator(".trace")).toContainText("→");
  await expect(page.locator("#related")).toBeVisible();
  await page.goto("/hire");
  await expect(page.locator("a[download$='.vcf']")).toHaveAttribute("href", /BEGIN%3AVCARD/);
  await page.getByRole("link", { name: "Privacy Policy" }).click();
  await expect(page.locator("#privacy")).toContainText("local storage");
  expect((await page.request.get("/third-party-notices.txt")).ok()).toBeTruthy();
});

test("small screens keep working controls and no horizontal overflow", async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, reducedMotion: "reduce", viewport: { width: 320, height: 700 } });
  for (const route of ["/", "/projects", "/lab", "/work/xero", "/hire", "/resume", "/legal"]) {
    await page.goto(route);
    await expect(page.locator(".reduced")).toBeVisible();
    await expect(page.locator(".pulse-cursor")).toHaveCount(0);
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect.soft(width, route).toBeLessThanOrEqual(321);
  }
  await page.close();
});
