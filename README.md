# A room of my own

A static Next.js App Router / TypeScript portfolio with a React Three Fiber bedroom, drei CameraControls, and a complete HTML text tour.

## Run

```sh
npm ci
npm run dev
```

Open `/` for the text portfolio and `/room/` for the interactive room. Desktop loads 3D automatically; phones start with the text tour and an **Explore in 3D** button. Nothing starts audio until a Play button is clicked. The radio is an original Web Audio jazz-style sketch, not a recording. The audio stops when leaving the room or switching to text-only mode.

## Make it yours

- Edit `src/lib/content.ts` for your name, bio, project links, resume URL and object stories. Edit `src/lib/layout.ts` for object positions, rotations, sizes, and camera views. The supplied name and project entries are explicitly placeholders.
- Replace `public/resume.txt` with your real resume, or point `profile.resumeUrl` at a PDF or external URL. The included resume is clearly labeled as a template.
- The bedroom uses metres: about 4.84m across X (11ft + the 0.88m door + 2ft), 5.1m along Z, and 2.7m high. The sky window is at negative Z and the door is on the opposite short wall. All objects are procedural primitives, with local canvas textures for terminals; there are no downloaded models, textures, fonts, or audio files.
- Click an object to glide toward it. Drag to look, scroll/pinch to zoom, and use **Reset view** or Escape to return to the doorway. System reduced-motion preferences disable camera glides. The numbered HTML menu and native expandable notes provide the same content using keyboard, touch, or no JavaScript.

## Verify and export

```sh
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

The browser tests serve the built `out/` directory, not a Next.js server. They default to `/usr/bin/chromium` in this environment. On another system, set `CHROMIUM_PATH` to an installed Chromium executable. Tests cover both routes, all ten object stories/cards, radio interaction, mobile lazy loading, deep links, no JavaScript, reduced motion, and WebGL failure.

`npm run build` produces plain files in `out/`, with `output: 'export'`, unoptimized images, and trailing slashes. `npm run start` serves that export locally on port 3000. No backend, environment variables, API routes, runtime Next.js server, or cloud credentials are needed.

## Later: private S3 + CloudFront

Terraform and deployment are intentionally deferred. Upload **the contents** of `out/` to a private S3 bucket. Use the S3 REST origin with CloudFront Origin Access Control and a bucket policy granting only that distribution read access. Block public S3 access. Set the CloudFront default root object to `index.html`.

For direct visits to `/room/`, use a viewer-request CloudFront Function that appends `index.html` to paths ending in `/`, and redirects extensionless page paths such as `/room` to `/room/` while preserving query strings. Do not append to asset paths or rewrite every 403/404 to the home page: missing assets should stay missing. This is necessary because the S3 REST origin does not resolve directory indexes. It is also suitable for any additional exported page routes. Give fingerprinted `/_next/static/` assets long immutable caching and HTML short caching; upload new assets before HTML and invalidate changed HTML paths after deploy.

A private S3 origin prevents visitors from bypassing CloudFront. It does **not** restrict the site's audience; add viewer authentication later if the site itself must be private.
