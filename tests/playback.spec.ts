import { chromium, test, expect } from "@playwright/test";

for (const mobile of [false, true]) {
  test.describe(mobile ? "touch" : "desktop", () => {
    test("automatic Soundings, navigation and persistent mute", async ({ baseURL }) => {
      const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--autoplay-policy=" +
        (mobile ? "document-user-activation-required" : "no-user-gesture-required")] });
      try {
      const page = await browser.newPage({ baseURL, hasTouch: mobile, isMobile: mobile,
        viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 } });
      await page.addInitScript(block => {
        let tapped = false;
        window.addEventListener("click", event => { tapped = event.isTrusted; }, true);
        window.AudioContext = class extends AudioContext {
          override resume() {
            if (block && !tapped) {
              document.documentElement.dataset.blocked = "true";
              return Promise.reject(new DOMException("Gesture required", "NotAllowedError"));
            }
            return super.resume();
          }
          constructor() {
            super();
            document.documentElement.dataset.contexts = String(Number(document.documentElement.dataset.contexts || 0) + 1);
          }
        };
      }, mobile);
      await page.goto("/");
      const mute = page.getByRole("button", { name: "Mute sound" });
      if (mobile) {
        await expect(page.locator("html")).toHaveAttribute("data-blocked", "true");
        await expect(mute).toHaveCount(0);
        await page.getByRole("button", { name: "Skip intro" }).tap();
      }
      await expect(mute).toBeVisible();
      await page.locator(".hero-cta a[href='/hire']").first().click();
      await expect(page).toHaveURL(/\/hire\/?$/);
      await expect(mute).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("data-contexts", mobile ? "2" : "1");
      await mute.click();
      await page.reload();
      await expect(page.locator('[data-mode="immersive"]')).toBeVisible();
      await page.keyboard.press("Enter");
      await expect(mute).toHaveCount(0);
      await expect(page.locator("html")).not.toHaveAttribute("data-contexts");
      } finally { await browser.close(); }
    });
  });
}
