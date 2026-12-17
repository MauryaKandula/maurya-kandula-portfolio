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
    await page.addInitScript(() => {
      try { sessionStorage.removeItem("mz-descent-seen"); } catch {}
      (window as unknown as { __CWV__?: { lcp: number; cls: number } }).__CWV__ = { lcp: 0, cls: 0 };
      try {
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            const cwv = (window as unknown as { __CWV__: { lcp: number; cls: number } }).__CWV__;
            if (e.entryType === "largest-contentful-paint") cwv.lcp = Math.max(cwv.lcp, e.startTime);
            if (e.entryType === "layout-shift" && !(e as unknown as { hadRecentInput: boolean }).hadRecentInput) {
              cwv.cls += (e as unknown as { value: number }).value;
            }
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            const cwv = (window as unknown as { __CWV__: { lcp: number; cls: number } }).__CWV__;
            if (!(e as unknown as { hadRecentInput: boolean }).hadRecentInput) {
              cwv.cls += (e as unknown as { value: number }).value;
            }
          }
        }).observe({ type: "layout-shift", buffered: true });
      } catch {}
    });
    await page.goto("/");
    await page.waitForFunction(
      () => {
        const f = Number(window.__MZ__?.form ?? 1);
        return f > 0.14 && f < 0.65;
      },
      null,
      { timeout: 10000 },
    );
    await page.screenshot({ path: "screenshots/tmp/v13-intro-mk.png" });
    const skip = page.getByRole("button", { name: "Skip intro", exact: true });
    if (await skip.isVisible().catch(() => false)) await skip.click();
    await page.waitForFunction(() => Number(window.__MZ__?.form) === 1, null, { timeout: 20000 });
    await page.waitForTimeout(800);

    // 0% Solid state + idle auto-rotation advances smoothly and pauses while held
    const solid = await page.evaluate(() => window.__MZ__);
    expect(Number(solid?.liquid ?? 1)).toBeLessThan(0.05);
    expect(solid?.meshVisible).toBe(true);
    const yaw0 = Number(solid?.autoYaw ?? 0);
    await page.waitForTimeout(1150);
    const yaw1 = await page.evaluate(() => Number(window.__MZ__?.autoYaw ?? 0));
    expect(yaw1 - yaw0).toBeGreaterThan(0.025);
    const cwv = await page.evaluate(() => (window as unknown as { __CWV__?: { lcp: number; cls: number } }).__CWV__);
    console.log("CWV_1440", JSON.stringify(cwv));
    expect(Number(cwv?.cls ?? 1)).toBeLessThanOrEqual(0.1);
    await page.screenshot({ path: "screenshots/tmp/v13-mk-restored-hero.png" });

    // Hold-and-drag pauses autoYaw while held
    const control = page.getByRole("button", { name: "MK sculpture", exact: true });
    const box = (await control.boundingBox())!;
    for (const f of [0.2, 0.35, 0.7, 0.85]) {
      await page.mouse.move(box.x + box.width * f, box.y + box.height * 0.5);
      await page.mouse.down();
      await page.waitForTimeout(80);
      if (await page.evaluate(() => !!(window.__MZ__?.sculpture as { held: boolean })?.held)) break;
      await page.mouse.up();
    }
    const heldYawStart = await page.evaluate(() => Number(window.__MZ__?.autoYaw ?? 0));
    await page.waitForTimeout(350);
    const heldYawEnd = await page.evaluate(() => Number(window.__MZ__?.autoYaw ?? 0));
    expect(Math.abs(heldYawEnd - heldYawStart)).toBeLessThan(0.002);
    await page.mouse.up();

    // Trigger rapid downward scroll -> mid & full dissolution WITHOUT scroll-driven spin
    await page.evaluate(() => window.scrollBy({ top: 520, behavior: "instant" }));
    await page.waitForTimeout(110);
    await page.screenshot({ path: "screenshots/tmp/v12-5-absorb-mid.png" });
    await page.evaluate(() => window.scrollBy({ top: 520, behavior: "instant" }));
    await page.waitForFunction(() => Number(window.__MZ__?.liquid ?? 0) > 0.75, null, { timeout: 3500 });
    await page.screenshot({ path: "screenshots/tmp/v12-5-absorb-full.png" });

    // Wait for scroll stop -> front-facing MK reform before idle spin resumes
    await expect.poll(() => page.evaluate(() => Number(window.__MZ__?.liquid ?? 1)), { timeout: 6000 }).toBeLessThan(0.04);
    const restored = await page.evaluate(() => window.__MZ__);
    expect(restored?.meshVisible).toBe(true);
    expect(Math.abs(Number(restored?.rotationY ?? 9))).toBeLessThan(0.35);
    await page.screenshot({ path: "screenshots/tmp/v12-5-reformed-front.png" });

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

    const topDepth = await page.evaluate(() => Number(getComputedStyle(document.documentElement).getPropertyValue("--ocean-depth") || "0"));
    expect(topDepth).toBeLessThan(0.12);

    await page.locator("#xero-os").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: /Inspect CPU spike/ }).click();
    await page.getByRole("button", { name: /D-Bus \/ Polkit Boundary/ }).click();
    await expect(page.locator(".xero-inspector")).toContainText("Isolated session privilege boundary");
    await page.waitForTimeout(900);
    await page.screenshot({ path: "screenshots/tmp/v13-xero-os.png" });

    // Horizontal exhibition navigation & desktop partial next-slide peek
    const flag = page.locator("#work .flagships");
    await flag.scrollIntoViewIfNeeded();
    const peek = await flag.evaluate((el) => {
      const rail = el.querySelector(".flag-rail") as HTMLElement;
      const slide = el.querySelector(".flag-slide") as HTMLElement;
      return { railW: rail.clientWidth, slideW: slide.clientWidth };
    });
    expect(peek.slideW).toBeLessThan(peek.railW);
    await flag.getByRole("button", { name: "Next flagship" }).click();
    await expect(flag.locator(".flag-nav")).toContainText("02 / 06");
    await flag.getByRole("tab", { name: "Show DeepGuard" }).click();
    await expect(flag.locator(".flag-nav")).toContainText("04 / 06");

    // Maurya's Core DNA interactive pillar switcher + 5th Active R&D tab
    await page.locator("#current").scrollIntoViewIfNeeded();
    await page.getByRole("tab", { name: /Real-Time Voice & AI/ }).click();
    await expect(page.locator(".core-panel")).toContainText("16kHz AudioWorklet");
    await page.getByRole("tab", { name: /Active R&D & Roadmap/ }).click();
    await expect(page.locator(".core-panel")).toContainText("D-Bus/Polkit");

    // 5-zone underwater bathymetry captures: TWILIGHT (22%), MIDNIGHT (48%), ABYSS (72%), HADAL CORE (#contact)
    const maxScroll = await page.evaluate(() => Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round(maxScroll * 0.22));
    await page.waitForTimeout(1000);
    await page.screenshot({ path: "screenshots/tmp/v12-5-twilight.png" });

    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round(maxScroll * 0.48));
    await page.waitForTimeout(1000);
    await page.screenshot({ path: "screenshots/tmp/v12-5-midnight.png" });

    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round(maxScroll * 0.72));
    await page.waitForTimeout(1000);
    await page.screenshot({ path: "screenshots/tmp/v12-5-abyss.png" });

    // Final signal deep abyssal darkening capture (HADAL CORE)
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1600);
    const botDepth = await page.evaluate(() => Number(getComputedStyle(document.documentElement).getPropertyValue("--ocean-depth") || "0"));
    expect(botDepth).toBeGreaterThan(0.85);
    await expect(page.locator(".depth-readout")).toContainText("HADAL CORE");
    await page.screenshot({ path: "screenshots/tmp/v12-5-hadal-core.png" });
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
    await page.screenshot({ path: "screenshots/tmp/v12-5-mobile.png" });
    await page.locator("#xero-os").scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await page.screenshot({ path: "screenshots/tmp/v12-1-mobile-xero.png" });
    await page.setViewportSize({ width: 2560, height: 1080 });
    await page.goto("/");
    const skipUltra = page.getByRole("button", { name: "Skip intro", exact: true });
    if (await skipUltra.isVisible().catch(() => false)) await skipUltra.click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: "screenshots/tmp/v12-1-ultrawide-hero.png" });
  });

  test("V12.6 spatial anchors alternate sides on desktop, degrade safely on tablet, and submerge on mobile", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    // 1920x1080 Desktop: alternating right/left anchors without obstructing content
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto("/");
    const skip = page.getByRole("button", { name: "Skip intro", exact: true });
    if (await skip.isVisible().catch(() => false)) await skip.click();
    await page.waitForTimeout(800);

    const checkAnchor = async (id: string, side: "left" | "right", shot?: string) => {
      await page.locator(`#${id}`).evaluate((el) => {
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.16, behavior: "instant" });
      });
      await page.waitForTimeout(1450);
      const mz = await page.evaluate(() => window.__MZ__ as { anchor?: { id: string; mode: string; x: number; interactive: boolean }; sculpture?: { left: number; width: number } });
      expect(mz.anchor?.id).toBe(id);
      if (side === "left") expect(Number(mz.anchor?.x ?? 1)).toBeLessThan(0.45);
      else expect(Number(mz.anchor?.x ?? 0)).toBeGreaterThan(0.55);
      if (shot) await page.screenshot({ path: shot });
    };

    await checkAnchor("current", "left", "screenshots/tmp/v12-6-1920-core.png");
    await checkAnchor("lab-preview", "right", "screenshots/tmp/v12-6-1920-lab.png");
    await checkAnchor("about", "left", "screenshots/tmp/v12-6-1920-about.png");

    // 2560x1080 Ultrawide hero
    await page.setViewportSize({ width: 2560, height: 1080 });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(1000);
    await page.screenshot({ path: "screenshots/tmp/v12-6-2560-hero.png" });

    // 1440x900 Laptop submerged background behind Flagships
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator("#work").evaluate((el) => {
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.16, behavior: "instant" });
    });
    await page.waitForTimeout(1450);
    await page.screenshot({ path: "screenshots/tmp/v12-6-1440-work.png" });

    // 768x1024 Tablet safe degradation
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.locator("#xero-os").scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    const tabOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(tabOverflow).toBeLessThanOrEqual(1);
    await page.screenshot({ path: "screenshots/tmp/v12-6-768-tablet.png" });

    // 390x844 & 360x800 Mobile submerged background reconstruction
    for (const [w, h, shot] of [
      [390, 844, "screenshots/tmp/v12-6-390-mobile-bg.png"],
      [360, 800, "screenshots/tmp/v12-6-360-mobile-bg.png"],
    ] as const) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("/");
      const skipMob = page.getByRole("button", { name: "Skip intro", exact: true });
      if (await skipMob.isVisible().catch(() => false)) await skipMob.click();
      await page.waitForTimeout(600);
      const topState = await page.evaluate(() => (window.__MZ__?.anchor as { mode: string; interactive: boolean }));
      expect(topState.mode).toBe("foreground");
      expect(topState.interactive).toBe(true);

      await page.locator("#current").evaluate((el) => {
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.18, behavior: "instant" });
      });
      await page.waitForTimeout(1400);
      const bgState = await page.evaluate(() => (window.__MZ__?.anchor as { mode: string; interactive: boolean; fogFactor: number }));
      expect(bgState.mode).toBe("background");
      expect(bgState.interactive).toBe(false);
      expect(bgState.fogFactor).toBeGreaterThanOrEqual(0.55);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
      await page.screenshot({ path: shot });
    }

    expect(errors).toEqual([]);
  });
});
