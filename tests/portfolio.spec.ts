import { expect, test } from "@playwright/test";


test("static home links to projects, resume, and the room", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Making things that make sense." })).toBeVisible();
  await expect(page.locator(".project-card")).toHaveCount(2);
  const orchestration = page.locator(".project-card").filter({ hasText: "Orchestration layer" });
  await expect(orchestration).toContainText("Private repo");
  await expect(orchestration.getByRole("link")).toHaveCount(0);
  const rag = page.locator(".project-card").filter({ hasText: "RAG support system" });
  const code = rag.getByRole("link", { name: /GitHub/ });
  await expect(code).toHaveAttribute("href", "https://github.com/StevenMC06/RAG-support-system");
  await expect(code).toHaveAttribute("target", "_blank");
  await expect(code.locator("img")).toHaveAttribute("src", "/icons/github.svg");
  for (const card of [orchestration, rag]) {
    await expect(card.getByRole("listitem")).toHaveCount(3);
    await expect(card.locator(".project-stack")).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: "About me." })).toBeVisible();
  const resume = page.getByRole("link", { name: "Open PDF" });
  const pdf = await request.get((await resume.getAttribute("href"))!);
  expect(pdf.ok()).toBeTruthy();
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  expect((await request.get("/resume-preview.png")).ok()).toBeTruthy();
  await page.getByRole("link", { name: /Enter my room/ }).click();
  await expect(page).toHaveURL(/\/room-v2\/$/);
});

test("shared links have an image and icon, and the placeholder resume is gone", async ({ page, request }) => {
  await page.goto("/");
  const image = new URL((await page.locator('meta[property="og:image"]').getAttribute("content"))!);
  expect(image.origin).toBe("https://stevenmc.com");
  const icon = (await page.locator('link[rel="icon"]').getAttribute("href"))!;
  for (const path of [image.pathname, icon]) expect((await request.get(path)).ok()).toBeTruthy();
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  expect((await request.get("/resume.txt")).status()).toBe(404);
});

test("homepage loads the inline room on scroll and preserves usable contact assets", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".inline-room canvas")).toHaveCount(0);
  const room = page.getByRole("region", { name: "Inline interactive 3D bedroom", exact: true });
  await room.scrollIntoViewIfNeeded();
  await expect(room).toHaveAttribute("data-scene-ready", "true", { timeout: 20000 });
  await expect(page.getByText(/Read the room|Text only|10 objects/)).toHaveCount(0);
  const night = room.getByRole("button", { name: "Night" });
  await night.click();
  await expect(night).toHaveAttribute("aria-pressed", "true");
  await expect(room.locator("canvas")).toHaveAttribute("data-blend", "1", { timeout: 15000 });
  await expect(room.getByRole("link")).toHaveAttribute("href", "/room-v2/?light=night");
  await expect(page.getByRole("link", { name: "Enter my room" })).toHaveAttribute("href", "/room-v2/?light=night");
  await page.locator(".contact-link").first().scrollIntoViewIfNeeded();
  const contacts = page.locator(".contact-link");
  await expect(contacts).toHaveCount(4);
  for (const contact of await contacts.all()) {
    const image = contact.locator("img");
    await expect(image).toHaveAttribute("width", "24");
    await expect(image).toHaveAttribute("height", "24");
    expect((await request.get((await image.getAttribute("src"))!)).ok()).toBeTruthy();
    expect(await image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBeTruthy();
  }
  await expect(page.locator(".contact-github")).toHaveAttribute("href", "https://github.com/StevenMC06");
  expect(errors).toEqual([]);
});

test("mobile homepage fits narrow screens and automatically renders the room", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  const frame = page.locator(".inline-room .scene-frame");
  await frame.scrollIntoViewIfNeeded();
  await expect(frame).toHaveAttribute("data-scene-ready", "true", { timeout: 20000 });
  expect(await frame.locator("canvas").evaluate(node => getComputedStyle(node).touchAction)).toBe("pan-y");
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  }
});

test("the old room URL opens the Seattle bedroom directly", async ({ page }) => {
  await page.goto("/room/?light=day");
  await expect(page.getByRole("main", { name: "Seattle bedroom" })).toBeVisible();
  await expect(page.locator("canvas")).toHaveAttribute("data-blend", "0", { timeout: 20000 });
});

test("night links start in night mode and support keyboard switching", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/room-v2/?light=night");
  await expect(page.locator("canvas")).toHaveAttribute("data-blend", "1", { timeout: 20000 });
  await page.getByRole("button", { name: "Day" }).press("Enter");
  await expect(page.locator("canvas")).toHaveAttribute("data-blend", "0", { timeout: 15000 });
});
