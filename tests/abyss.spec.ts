import { test, expect } from "@playwright/test";

test("descent, sound opt-in, session, replay, sculpture and terminal", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => localStorage.setItem("mz-auto", "0"));
  await page.goto("/");
  const entry = page.locator(".entry");
  await expect(entry).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Primary" }).getByText("Resume")).toBeVisible();
  await page.getByRole("button", { name: "Enter with sound" }).click();
  await expect(page.getByRole("button", { name: "Mute sound" })).toBeVisible();
  await page.waitForFunction(() => Number(window.__MZ__?.intro) > 0.36);
  await page.screenshot({ path: "screenshots/tmp/abyss-entry.png" });
  await expect(entry).toBeHidden({ timeout: 8500 });
  await page.getByRole("button", { name: "Mute sound" }).click();
  await expect(page.locator(".hero-content")).toBeVisible();
  await page.screenshot({ path: "screenshots/tmp/abyss.png" });
  await page.reload();
  await expect(page.locator(".stage canvas")).toBeVisible();
  await expect(entry).toBeHidden();
  await page.getByRole("button", { name: /Sound settings/ }).click();
  await page.getByRole("button", { name: /Replay intro/ }).click();
  await expect(entry).toBeVisible();
  await page.getByRole("button", { name: "Enter silently" }).click();
  await expect(entry).toBeHidden();
  const slider = page.getByRole("button", { name: "MK sculpture", exact: true });
  for (let i = 0; i < 6; i++) await slider.press("ArrowRight");
  await page.waitForFunction(() => Number(window.__MZ__?.rotationY) > 1);
  await slider.press("Escape");
  await page.waitForFunction(() => Math.abs(Number(window.__MZ__?.rotationY)) < 0.35);
  await page.keyboard.press("Control+k");
  await page.getByRole("button", { name: /Open terminal/ }).click();
  const input = page.getByLabel("Terminal command");
  for (const [command, text] of [["whoami", "Andhra University"], ["projects", "14 public"], ["__proto__", "Unknown command"]]) {
    await input.fill(command);
    await input.press("Enter");
    await expect(page.getByRole("log")).toContainText(text);
  }
  await input.fill("clear");
  await input.press("Enter");
  await expect(page.getByRole("log")).toBeEmpty();
  await input.fill("midnight");
  await input.press("Enter");
  await expect(input).toBeHidden();
  expect(errors).toEqual([]);
});

test("Frontier experiments stay interactive without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind === "webgl2" ? null : Reflect.apply(get, this, [kind, ...rest]);
    } as typeof get;
  });
  await page.goto("/#frontier");
  await expect(page.locator(".engineer")).toBeVisible();
  await expect(page.locator(".entry")).toHaveCount(0);
  const lab = page.locator("#frontier");
  await lab.getByText("A online").click();
  await expect(lab.locator("output")).toContainText("120 / 120");
  await lab.getByLabel("Failover").uncheck();
  await expect(lab.locator("output")).toContainText("40 dropped");
  await lab.getByRole("button", { name: /PRISM/ }).click();
  await lab.getByRole("slider").fill("100");
  await expect(lab.locator("output")).toContainText("0 true positives");
  await lab.getByRole("button", { name: /ECHO/ }).click();
  await lab.getByRole("searchbox").fill("PyQt6");
  await expect(lab.getByRole("link", { name: /CyberNotes/ })).toBeVisible();
});
