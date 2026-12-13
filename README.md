# A room of my own

A static Next.js App Router / TypeScript portfolio with a React Three Fiber bedroom, drei CameraControls, and a complete HTML text tour.

## Run

```sh
npm ci
npm run dev
```

Open `/` for the portfolio matching the approved Figma design. Its inline room loads automatically as the section approaches the viewport on desktop and mobile; scrolling remains available over the canvas. Open `/room-v2/` or `/room/` for the full-screen Seattle bedroom with day and night lighting. The text tour and radio are on the homepage. Nothing starts audio until a Play button is clicked. The radio is an original Web Audio jazz-style sketch, not a recording. The audio stops when leaving the room or switching to text-only mode.

## Make it yours

- Edit `src/lib/content.ts` for your name, bio, About me, Currently, projects, contact links, resume URL and object stories. Edit `src/lib/layout.ts` for object positions, rotations, sizes, and camera views.
- Replace `public/resume.pdf` when updating the résumé. The homepage displays a raster preview of its first page and provides open/download links. Regenerate `public/resume-preview.png` after changing the PDF: `pdftoppm -f 1 -singlefile -scale-to 1600 -png public/resume.pdf public/resume-preview`. The current PDF is the supplied `Resume.pdf`.
- The bedroom uses metres: about 4.84m across X (11ft + the 0.88m door + 2ft), 5.1m along Z, and 2.7m high. The sky window is at negative Z and the door is on the opposite short wall. All objects are procedural primitives, with local canvas textures for terminals; there are no downloaded 3D models, textures, or audio recordings. Inter fonts are self-hosted with their OFL license; contact logos use the same Simple Icons source as the Figma design.
- Click an object to glide toward it. Drag to look, scroll/pinch to zoom, and use **Reset view** or Escape to return to the doorway. System reduced-motion preferences disable camera glides. The numbered HTML menu and native expandable notes provide the same content using keyboard, touch, or no JavaScript.

## Verify and export

```sh
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

The browser tests serve the built `out/` directory, not a Next.js server. They default to `/usr/bin/chromium` in this environment. On another system, set `CHROMIUM_PATH` to an installed Chromium executable. Tests cover both routes, the real PDF and contact assets, responsive widths, scroll-triggered inline 3D loading, all ten object stories/cards, radio interaction, deep links, no JavaScript, reduced motion, and WebGL failure.

`npm run build` produces plain files in `out/`, with `output: 'export'`, unoptimized images, and trailing slashes. `npm run start` serves that export locally on port 3000. No backend, environment variables, API routes, runtime Next.js server, or cloud credentials are needed.

## Deploy to Cloudflare

The export needs static hosting, not OpenNext or a Next.js Worker adapter.

### Existing Workers project (`porfolio`)

Connect `StevenMC06/porfolio`, branch `main`, with:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy --assets ./out`
- Root directory: `/`

The committed `wrangler.jsonc` sets the Worker name, required compatibility date, assets directory, and real 404 handling. No Worker script or server runtime is used. Once the deployment URL works, add `stevenmc.com` as a custom domain under the Worker's Domains & Routes settings. Add `www.stevenmc.com` there too if desired.

### Alternative: Cloudflare Pages

Create a Pages Git project with the same repository and branch. Use build command `npm run build` and output directory `out`; there is no deploy command. Add the domain under Pages → Custom domains. Use either Pages or the existing Workers project, not both for the same hostname.

The frontend needs no secrets or environment variables. Keep any existing email DNS records when connecting the domain.
