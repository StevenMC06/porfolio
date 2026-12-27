import { expect, test, type Page } from "@playwright/test";
import type { Interaction } from "../src/app/room-v2/interactions";

// Pixels on visible geometry in the approved 1024x896 Blender overview.
// Intentionally independent of the app's picking code and interaction targets.
const overview: Record<Interaction, [number, number]> = {
  julio: [589, 560], desk: [671, 345], laptop: [756, 433],
  radio: [584, 626], bookshelf: [576, 272], chess: [534, 517],
  porsche: [496, 565], airplane: [467, 571], window: [307, 351], clothes: [461, 633],
};
const forecast = "https://api.open-meteo.com/v1/forecast**";
const rain = {
  current: { temperature_2m: 45.1, apparent_temperature: 36.6, weather_code: 61, is_day: 1 },
  daily: { sunrise: ["2026-12-15T07:50"], sunset: ["2026-12-15T16:18"] },
};
const render = { timeout: 30000 };

async function openRoom(page: Page, light: "day" | "night") {
  await page.goto(`/room-v2/?debug=1&light=${light}`);
  const canvas = page.locator("canvas");
  await expect(canvas).toHaveAttribute("data-blend", light === "day" ? "0" : "1", render);
  await expect(canvas).toHaveAttribute("data-zoom", /\d/, render);
  return canvas;
}

for (const mobile of [false, true]) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1024, height: 896 };
  const light = mobile ? "night" : "day";
  test.describe(mobile ? "Mobile touch" : "Desktop mouse", () => {
    test.use({ viewport, hasTouch: mobile, reducedMotion: mobile ? "reduce" : "no-preference" });
    test(`all ten objects respond to real ${light} scene input`, async ({ page }, info) => {
      test.setTimeout(300000); // CI renders 3D in software.
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.route(forecast, route => route.fulfill({ json: rain }));
      const canvas = await openRoom(page, light);
      const zoom = (await canvas.getAttribute("data-zoom"))!;
      const scale = Math.min(viewport.width * 1.15 / 1024, viewport.height / 896);
      const pointer = mobile ? page.touchscreen : page.mouse;
      for (const [id, [x, y]] of Object.entries(overview)) {
        await test.step(id, async () => {
          const px = viewport.width / 2 + (x - 512) * scale;
          const py = viewport.height / 2 + (y - 448) * scale;
          if ("tap" in pointer) await pointer.tap(px, py);
          else await pointer.click(px, py);
          await expect(canvas, `Selected ${id} at ${px}, ${py}`).toHaveAttribute("data-selected", id, render);
          const card = page.locator(`[data-room-card="${id}"]`);
          await expect(card).toBeVisible(render);
          if (!mobile && id !== "window") {
            await expect.poll(async () => {
              const metrics = JSON.parse(await canvas.getAttribute("data-effects") || "{}");
              return metrics[id] ?? 0;
            }, render).toBeGreaterThan(0);
          }
          if (id === "julio") {
            await expect.poll(async () => Number(await canvas.getAttribute("data-zoom")), render).toBeGreaterThan(Number(zoom));
          }
          if (id === "window") await expect(card).toContainText("45°F · Rain");
          if (id === "laptop") await expect(card.getByRole("link", { name: /Open PDF/ })).toHaveAttribute("href", "/resume.pdf");
          if (id === "clothes") await card.getByRole("button", { name: "Outdoor" }).click();
          if (id === "bookshelf") await card.getByLabel("Choose a book").selectOption({ index: 6 });
          if (id === "radio") {
            await expect(card.getByLabel("Volume")).toBeVisible();
            await card.getByRole("button", { name: /Pause/ }).click();
            await expect(card.getByRole("button", { name: /Play/ })).toBeVisible();
          }
          await expect(canvas).toHaveAttribute("data-blend", mobile ? "1" : "0");
          await page.screenshot({ path: info.outputPath(`${id}-${light}.png`), timeout: 30000 });
          await page.getByRole("button", { name: "Back to room" }).click();
          await expect(canvas).toHaveAttribute("data-selected", "", render);
          await expect(canvas).toHaveAttribute("data-zoom", zoom, render);
          await expect(card).toHaveCount(0, render);
        });
      }
      expect(errors).toEqual([]);
      console.log(await canvas.evaluate(el => ({
        triangles: el.dataset.triangles, drawCalls: el.dataset.calls,
        heap: (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize,
      })));
    });
  });
}

test("keyboard navigation, rapid cancellation and weather failure", async ({ page }) => {
  test.setTimeout(90000);
  await page.route(forecast, route => route.abort());
  const canvas = await openRoom(page, "day");
  const zoom = (await canvas.getAttribute("data-zoom"))!;
  await page.getByRole("button", { name: "Window", exact: true }).press("Enter");
  await expect(page.locator('[data-room-card="window"]')).toContainText("Live conditions unavailable.", render);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Julio", exact: true }).press("Enter");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-room-card]")).toHaveCount(0, render);
  await expect(canvas).toHaveAttribute("data-selected", "", render);
  await expect(canvas).toHaveAttribute("data-zoom", zoom, render);
});

test.describe("Phone gestures", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" });
  test("pinch zooms, drag moves without selecting, and taps still work", async ({ page }) => {
    test.setTimeout(120000);
    await page.route(forecast, route => route.fulfill({ json: rain }));
    const canvas = await openRoom(page, "day");
    const zoom = async () => Number(await canvas.getAttribute("data-zoom"));
    const start = await zoom();
    const session = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", ...points: [number, number][]) =>
      session.send("Input.dispatchTouchEvent", { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
    const pinch = async (from: number, to: number) => {
      await touch("touchStart", [195 - from, 422], [195 + from, 422]);
      for (let i = 1; i <= 5; i++) {
        const gap = from + (to - from) * i / 5;
        await touch("touchMove", [195 - gap, 422], [195 + gap, 422]);
      }
      await touch("touchEnd");
    };
    await pinch(40, 80);
    await expect.poll(zoom, render).toBeCloseTo(start * 2, 0);

    // Julio sits right of center. Drag him there, then tap where he lands.
    const [x, y] = overview.julio;
    const scale = 390 * 1.15 / 1024 * 2;
    const at = [195 + (x - 512) * scale, 422 + (y - 448) * scale];
    await touch("touchStart", [240, 500]);
    for (let i = 1; i <= 5; i++) await touch("touchMove", [240 - i * 10, 500 - i * 10]);
    await touch("touchEnd");
    await expect(canvas).toHaveAttribute("data-selected", "");
    expect(await zoom()).toBeCloseTo(start * 2, 0);
    await page.touchscreen.tap(at[0] - 50, at[1] - 50);
    await expect(canvas).toHaveAttribute("data-selected", "julio", render);
    await page.getByRole("button", { name: "Back to room" }).click();
    await expect(canvas).toHaveAttribute("data-selected", "", render);

    // Pinching all the way out always returns to the whole room.
    await pinch(120, 20);
    await expect.poll(zoom, render).toBeCloseTo(start, 1);
  });
});
