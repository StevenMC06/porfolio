import { expect, test } from "@playwright/test";
import { Euler, Matrix4, PerspectiveCamera, Quaternion, Vector3 } from "three";
import { roomLayout, type LayoutChildren } from "../src/lib/layout";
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
  await expect(page).toHaveURL(/\/room\/$/);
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

test("every text menu entry opens its content and a 3D card", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/room/");
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.locator(".scene-frame")).toHaveAttribute("data-scene-ready", "true");
  for (const object of roomObjects) {
    await page.getByRole("navigation", { name: "Objects in my room" }).getByRole("link", { name: object.name, exact: false }).click();
    await expect(page.locator(`#${object.id}`)).toHaveAttribute("open", "");
    await expect(page.getByRole("region", { name: `${object.name} detail` })).toContainText(object.description);
    await expect(page.getByRole("region", { name: `${object.name} detail` })).toBeInViewport();
  }
  await page.keyboard.press("Escape");
  await expect(page.locator(".object-card")).toHaveCount(0);
  expect(errors).toEqual([]);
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
  await page.goto("/room/#radio");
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

// Find a real monitor in the layout rather than hard-coding a screen coordinate.
function monitorPosition(nodes: LayoutChildren, parent = new Matrix4()): Vector3 | undefined {
  if (Array.isArray(nodes)) {
    for (const node of nodes) {
      const point = monitorPosition(node, parent);
      if (point) return point;
    }
  } else if (nodes.kind === "group") {
    const transform = new Matrix4().compose(
      new Vector3(...(nodes.position ?? [0, 0, 0])),
      new Quaternion().setFromEuler(new Euler(...(nodes.rotation ?? [0, 0, 0]))),
      new Vector3(...(nodes.scale ?? [1, 1, 1])),
    );
    return monitorPosition(nodes.children, parent.clone().multiply(transform));
  } else if (nodes.kind === "terminal" && !nodes.small) {
    return new Vector3(...nodes.at).applyMatrix4(parent);
  }
}

test("clicking a monitor in the scene opens the desk card", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/room/");
  await expect(page.locator(".scene-frame")).toHaveAttribute("data-scene-ready", "true");
  const canvas = page.locator("canvas");
  const bounds = (await canvas.boundingBox())!;
  const { doorway, projection } = roomLayout.camera;
  const camera = new PerspectiveCamera(projection.fov, bounds.width / bounds.height, projection.near, projection.far);
  camera.position.set(...doorway.camera);
  camera.lookAt(...doorway.target);
  camera.updateMatrixWorld();
  const point = monitorPosition(roomLayout.parts.desk)!.project(camera);
  await canvas.click({ position: { x: (point.x + 1) * bounds.width / 2, y: (1 - point.y) * bounds.height / 2 } });
  await expect(page.getByRole("region", { name: "The desk detail" })).toBeInViewport();
});

test("mobile is text-first, supports deep links, and loads 3D only on request", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/room/#julio");
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("#julio")).toHaveAttribute("open", "");
  await expect(page.locator("#julio")).toContainText("Head of security.");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  await page.getByRole("button", { name: "Explore in 3D" }).click();
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.getByRole("region", { name: "Julio detail" })).toBeVisible();
  await page.getByRole("button", { name: "Text only" }).click();
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("all content is available without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/room/");
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip the 3D room and read all object descriptions" })).toBeFocused();
  await expect(page.getByRole("link", { name: "Skip the 3D room and read all object descriptions" })).toBeInViewport();
  await page.keyboard.press("Enter");
  for (const object of roomObjects) {
    await page.locator(`#${object.id} summary`).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(`#${object.id} .note-body`)).toContainText(object.description);
  }
  await context.close();
});

test("reduced motion works and the WebGL fallback preserves the text tour", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      if (type.includes("webgl")) return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await page.goto("/room/");
  await expect(page.getByRole("heading", { name: "The text tour is open." })).toBeVisible();
  await page.getByRole("navigation", { name: "Objects in my room" }).getByRole("link", { name: "The desk" }).click();
  await expect(page.locator("#desk .note-body")).toBeVisible();
});
