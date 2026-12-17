import { test, expect, type Page } from "@playwright/test";

const routeErrors: string[] = [];
function watch(page: Page) {
  page.on("console", (m) => {
    if (m.type() === "error") routeErrors.push(`[console.error] ${m.text()}`);
  });
  page.on("pageerror", (e) => routeErrors.push(`[pageerror] ${e.message}`));
}

test.describe("portfolio multi-route verification", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("project archive filters by domain, technology, status, and shows More-to-Come", async ({ page }) => {
    watch(page);
    await page.goto("/projects");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Complete Project Library");
    await expect(page.locator(".filter-pill")).toHaveCount(12);
    await expect(page.getByText("THE NEXT BUILD IS ALREADY TAKING SHAPE.")).toBeVisible();

    await page.getByLabel("Filter by technology").selectOption("PyQt6");
    await expect(page.getByRole("heading", { name: "CyberNotes" })).toBeVisible();

    await page.getByLabel("Filter by project status").selectOption("Released");
    await expect(page.getByRole("heading", { name: "CyberNotes" })).toBeVisible();

    await page.getByRole("button", { name: "Clear filters" }).click();
    await page.getByRole("button", { name: /Concepts/ }).click();
    await page.getByRole("button", { name: "Clear filters" }).click();
    await page.getByLabel("Filter by project status").selectOption("In Active Development");
    await expect(page.getByRole("heading", { name: "XERO OS", exact: true })).toBeVisible();
    await page.screenshot({ path: "screenshots/12-projects-archive.png" });
  });

  test("flagship case studies render architecture diagrams and verified results", async ({ page }) => {
    watch(page);
    for (const slug of ["xero", "cyber-notes", "toolforge", "deepguard", "ryft-io", "angel-x"]) {
      await page.goto(`/work/${slug}`);
      await expect(page.locator("svg.arch-svg")).toBeVisible();
      await expect(page.getByText("Documented Limitations")).toBeVisible();
    }
    await page.goto("/work/deepguard");
    await expect(page.getByText("70%", { exact: true })).toBeVisible();
    await page.waitForTimeout(550);
    await page.screenshot({ path: "screenshots/13-case-study-deepguard.png" });
  });

  test("engineering lab renders all 8 interactive simulations", async ({ page }) => {
    watch(page);
    await page.goto("/lab");
    await expect(page.getByText(/Educational & Architectural Simulations/i)).toBeVisible();
    await expect(page.locator(".lab-card")).toHaveCount(8);

    await page.getByRole("button", { name: "Fire Cannon" }).click();
    await expect(page.getByText(/FIRE_CANNON/)).toBeVisible();
    await expect(page.locator("#sha256")).toContainText("Skipped (unique byte length)");
    await page.screenshot({ path: "screenshots/14-engineering-lab.png" });
  });

  test("hiring centre and Ask Maurya automated portfolio guide work seamlessly", async ({ page }) => {
    watch(page);
    await page.goto("/hire");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Evaluate Maurya Kandula");
    await expect(page.getByText("Evidence-Based Summary: Why Hire Me")).toBeVisible();
    await page.waitForTimeout(550);
    await page.screenshot({ path: "screenshots/16-hiring-centre.png" });

    // Open Ask Maurya automated guide
    await page.getByRole("button", { name: "Ask Maurya" }).click();
    const dialog = page.getByRole("dialog", { name: /Ask Maurya/i });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Automated Portfolio Guide");
    await dialog.getByLabel(/Ask about projects/i).fill("Tell me about XERO");
    await dialog.getByRole("button", { name: "Ask", exact: true }).click();
    await expect(dialog).toContainText("Dynamic Island");
    await page.screenshot({ path: "screenshots/17-ask-maurya.png" });
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("resume route, downloadable PDF, favicon, sitemap, and robots succeed", async ({ page, request }) => {
    watch(page);
    await page.goto("/resume");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Kandula Paul Saketh Maurya");
    await page.waitForTimeout(550);
    await page.screenshot({ path: "screenshots/15-resume-page.png" });

    const pdf = await request.get("/resume.pdf");
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()["content-type"]).toContain("application/pdf");
    expect((await pdf.body()).subarray(0, 8).toString("ascii")).toContain("%PDF-1.4");

    const fav = await request.get("/favicon.svg");
    expect(fav.status()).toBe(200);

    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
  });

  test("no console or page errors across inner routes", async () => {
    const filtered = routeErrors.filter((e) => !/favicon/.test(e));
    console.log("ROUTE CONSOLE:", JSON.stringify(filtered));
    expect(filtered).toEqual([]);
  });
});
