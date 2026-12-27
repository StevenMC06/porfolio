import { expect, test } from "@playwright/test";


test("static home links to projects, resume, and the room", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Welcome to my homepage." })).toBeVisible();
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
    await expect(card.locator(".step-buttons button")).toHaveCount(4);
    await expect(card.locator(".project-stack")).toBeVisible();
  }
  await expect(page.getByText("Interested in all kinds of computer science roles.")).toBeVisible();
  const jobs = page.getByRole("region", { name: "Experience." }).getByRole("article");
  await expect(jobs).toHaveCount(2);
  await expect(jobs.nth(0)).toContainText("Duracell");
  await expect(jobs.nth(1)).toContainText("Propper AI");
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

test("questions, project steps and the toolkit respond without moving the page", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const ask = page.getByRole("group", { name: "Ask me something" });
  await ask.getByRole("button", { name: "What are you studying?" }).click();
  await expect(ask.getByText("expect to graduate in June 2028")).toBeVisible();
  await expect(ask.getByText("Tools around AI")).toBeHidden();
  await expect(ask.getByRole("link", { name: "Source: Education" })).toHaveAttribute("href", "#education");
  const steps = page.getByRole("group", { name: "How the RAG support system works" });
  await steps.getByRole("button", { name: "Answer" }).press("Enter");
  await expect(steps.getByText("shows them as citations")).toBeVisible();
  await expect(steps.getByText("its text is extracted")).toBeHidden();
  const filter = page.getByRole("group", { name: "Show tools used in" });
  await filter.getByRole("button", { name: "Orchestration layer" }).click();
  // Every tool in the project's stack must also exist in the toolkit.
  await expect(page.locator('.toolkit-groups li[data-state="used"]')).toHaveCount(5);
  await filter.getByRole("button", { name: "RAG support system" }).click();
  await expect(page.locator('.toolkit-groups li[data-state="used"]')).toHaveCount(6);
  await filter.getByRole("button", { name: "Everything" }).click();
  await expect(page.locator(".toolkit-groups li[data-state]")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height);
});

test("the room preview shows a still image first and downloads the small files", async ({ page }) => {
  const files: string[] = [];
  page.on("request", request => { if (request.url().includes("/models/")) files.push(request.url().split("/").pop()!); });
  // Hold the model back so the still is all there is to see.
  let release = () => {};
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/room.glb.bin", async route => { await held; await route.continue(); });
  await page.goto("/");
  const frame = page.locator(".inline-room .scene-frame");
  await frame.scrollIntoViewIfNeeded();
  const still = frame.locator(".room-poster");
  await expect.poll(() => still.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBe(1188);
  await expect(frame).toHaveAttribute("data-scene-ready", "false");
  await expect(still).toHaveCSS("opacity", "1");
  release();
  await expect(frame).toHaveAttribute("data-scene-ready", "true", { timeout: 30000 });
  await expect(still).toHaveCSS("opacity", "0");
  expect(files).toContain("day-light-small.webp");
  expect(files).not.toContain("day-light.webp");
  expect(files).not.toContain("room.glb");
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
  await expect(page.locator(".contact-x")).toHaveAttribute("href", "https://x.com/CSteven240");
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
