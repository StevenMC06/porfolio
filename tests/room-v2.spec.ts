import { expect, test } from "@playwright/test";

test("Seattle bedroom renders geometry and switches lighting without reloading", async ({page}, info) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.setViewportSize({width: 1024,height:896});
  await page.route("https://api.open-meteo.com/**", route => route.fulfill({ json: {} }));
  await page.goto("/room-v2/?light=day");
  const canvas = page.locator("canvas");
  await expect.poll(async () => errors[0] || await canvas.getAttribute("data-blend"),{ timeout:30000 }).toBe("0");
  const tris = Number(await canvas.getAttribute("data-triangles"));
  expect(tris).toBeGreaterThan(240000);
  expect(tris).toBeLessThan(275000);
  const metrics = await page.evaluate(() => {
    const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
    const assets = resources.filter(x => x.name.includes("/models/room-v2/"));
    return { objects: assets.length, model: assets.reduce((a,r)=>a+r.encodedBodySize,0),
      total: resources.reduce((a,r)=>a+r.encodedBodySize,0), ms: Math.round(performance.now()) };
  });
  expect(metrics.model).toBeLessThan(10000000);
  await expect(page.getByRole("status")).toHaveCount(0);
  await page.screenshot({path:info.outputPath("day.png")});
  await page.evaluate(() => {
    const canvas = document.querySelector("canvas")!;
    let frames=0, start=0;
    new MutationObserver(() => {
      if (!frames) start = performance.now();
      canvas.dataset.frames=String(++frames);
      canvas.dataset.duration=String(Math.round(performance.now()-start));
    }).observe(canvas,{attributes:true,attributeFilter:["data-blend"]});
  });
  await page.getByRole("button",{name:"Night"}).click();
  await expect(canvas).toHaveAttribute("data-blend","1",{timeout:20000});
  console.log({ ...metrics, tris, calls:await canvas.getAttribute("data-calls"), frames:await canvas.getAttribute("data-frames"), duration:await canvas.getAttribute("data-duration") });
  await page.screenshot({path:info.outputPath("night.png")});
  await page.setViewportSize({width:390,height:844});
  await expect(canvas).toHaveCSS("width","390px");
  await page.getByRole("button",{name:"Day"}).press("Enter");
  await expect(canvas).toHaveAttribute("data-blend","0",{timeout:20000});
  await page.screenshot({path:info.outputPath("mobile.png")});
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 1280]) {
  test(`the ${width}px room has a clear way home`, async ({ page }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width, height: 800 });
    await page.route("https://api.open-meteo.com/**", route => route.fulfill({ json: {} }));
    await page.goto("/room-v2/?light=day");
    await expect(page.locator("canvas")).toHaveAttribute("data-blend", "0", { timeout: 30000 });
    const home = page.getByRole("link", { name: "Home", exact: true });
    // Start the radio, then switch objects so the floating pause control appears.
    await page.getByRole("button", { name: "Radio", exact: true }).press("Enter");
    await expect(page.locator('[data-room-card="radio"]')).toBeVisible();
    await page.keyboard.press("Escape");
    const pause = page.getByRole("button", { name: /Pause jazz/ });
    await expect(pause).toBeVisible({ timeout: 15000 });
    const boxes = await Promise.all([home, pause, page.getByRole("group", { name: "Lighting" })].map(async item => (await item.boundingBox())!));
    expect(Math.min(boxes[0].width, boxes[0].height)).toBeGreaterThanOrEqual(44);
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach(b =>
      expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y).toBeTruthy()));
    await home.click();
    await expect(page).toHaveURL(url => url.pathname === "/");
    await expect(page.getByRole("heading", { name: "Selected work." })).toBeVisible();
  });
}
