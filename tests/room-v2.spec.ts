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
