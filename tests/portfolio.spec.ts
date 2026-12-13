import { expect, test } from "@playwright/test";
import { roomObjects } from "../src/lib/content";

test("static home links to projects, resume, and the room", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Making things that make sense." })).toBeVisible();
  await expect(page.locator(".project-card")).toHaveCount(2);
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

test("homepage loads the inline room on scroll and preserves usable contact assets", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".inline-room canvas")).toHaveCount(0);
  const room = page.getByRole("region", { name: "Inline interactive 3D bedroom", exact: true });
  await room.scrollIntoViewIfNeeded();
  await expect(room).toHaveAttribute("data-scene-ready", "true", { timeout: 20000 });
  await page.locator(".inline-room-menu > summary").click();
  await page.getByRole("button", { name: "The desk", exact: true }).click();
  await expect(room.getByRole("region", { name: "The desk detail" })).toContainText("Where I work");
  await room.getByRole("button", { name: "Text only" }).click();
  await expect(room.locator("canvas")).toHaveCount(0);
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
  await page.goto("/room/");
  await expect(page.getByRole("main", { name: "Seattle bedroom" })).toBeVisible();
  await expect(page.locator("canvas")).toHaveAttribute("data-blend", "0", { timeout: 20000 });
});

test("all stories remain accessible without JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/");
  await page.locator(".inline-room-menu > summary").click();
  for (const item of roomObjects) {
    const story = page.locator(".inline-room-story").filter({ hasText: item.description });
    await story.locator("summary").click();
    await expect(story.locator("p").first()).toBeVisible();
  }
  await page.close();
});

test("radio is silent until Play and can be paused", async ({ page }) => {
  await page.addInitScript(() => {
    const Original = window.AudioContext;
    Object.assign(window, { audioContextsStarted: 0 });
    window.AudioContext = class extends Original {
      constructor(options?: AudioContextOptions) {
        super(options);
        Object.assign(window, { audioContextsStarted: (window as unknown as { audioContextsStarted: number }).audioContextsStarted + 1 });
      }
    };
  });
  await page.goto("/");
  await page.locator(".inline-room-menu > summary").click();
  await page.locator(".inline-room-story").filter({ hasText: "Old jazz" }).locator("summary").click();
  const play = page.getByRole("button", { name: "Play a little jazz" }).first();
  await expect(play).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(() => (window as unknown as { audioContextsStarted: number }).audioContextsStarted)).toBe(0);
  await play.click();
  const pause = page.getByRole("button", { name: "Pause the radio" }).first();
  await expect(pause).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => (window as unknown as { audioContextsStarted: number }).audioContextsStarted)).toBe(1);
  await pause.click();
  await expect(page.getByRole("button", { name: "Play a little jazz" }).first()).toHaveAttribute("aria-pressed", "false");
});
