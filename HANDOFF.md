# HANDOFF

This file is the working memory for the next agent or developer. Read it before you change the project. Update it after each major decision or milestone.

## Project

- Name: Sharma Florals Bouquet Builder.
- Repo: https://github.com/rznies/sharma-florals-bouquet-builder (public).
- Local path: `E:\mine\opencode\website\flourist`.
- Goal: A warm, phone-first MVP for a small flower shop. Customers build a bouquet from live stock and send a request. The florist accepts or declines and manages one simple shop page.
- Current phase: MVP build, then visual polish, tests, and handoff.

## User rules

1. Keep the codebase lean. No over-engineering. Stay inside the MVP brief.
2. Do not use any image generation API or video generation API. The user generated the source art with Antigravity and Nano Banana 3.
3. Ask the user before any action that costs money or any new important decision.
4. Use free plans only. Neon is on the free plan. No paid services.
5. Keep the GitHub repo updated with progress. Keep the README status current.
6. Write user-facing replies in ASD-STE100 style: short sentences, active voice, simple words, one idea per sentence.
7. Use the installed Matt Pocock skills where they fit: `tdd`, `implement`, `code-review`, `diagnosing-bugs`, `handoff`, and `wizard`.
8. Prefer to offload heavy work to Daytona when it is available and works. Keep the user's laptop free when possible.
9. The app must feel alive, smooth, and personal. It must not look or feel like generic software. It must not just work. It must look polished on a phone and on a desktop.

## Fixed product decisions

- The customer page is `/`. There is no customer login.
- The florist page is `/florist`. There is **no lock and no PIN**. The user chose this on purpose.
- Database: Neon Postgres, free plan. Project name: `sharma-florist`. Project id: `cool-surf-85599183`. Region: `aws-ap-southeast-1`.
- Stock rule: when a request is sent, the server reserves the stems in one transaction. Stock goes down at once. If the florist accepts, stock stays down. If the florist declines, stock goes back up.
- A flower is visible to customers only when `active = true` and `stock > 0`.
- Pricing: stem prices plus one flat arranging fee. Wraps are included in the fee. Zero stems means zero total. The server recalculates all prices.
- Preview mode: 1 to 2 stems is Petite. 3 or more stems is Classic. Zero stems is Empty.
- Defaults: 10 flower types, 3 wraps, arranging fee Rs 200, minimum 1 stem, maximum 20 stems.
- Wraps: Blush, Kraft, Sage. The florist can rename, enable, or disable each wrap. The florist cannot add a new wrap design in this MVP.
- Customer fields: card message (optional, max 180), name (required), phone (required, 10-digit Indian mobile). No address, date, payment, or delivery booking.
- One shared bouquet renderer is used on the customer page, the success card, and the florist request cards.
- Polling is used for stock and request updates. No WebSocket.
- No runtime AI. No Three.js. No GLSL. The bouquet is a 2D layered photo composition with deterministic placement. This keeps the app fast on cheap phones.

## Stack

- Next.js 16.5.3 (App Router), React 19.3.1, TypeScript.
- Tailwind CSS 4 with custom design tokens in `src/app/globals.css`.
- `pg` for Neon Postgres.
- Zod for input checks.
- Vitest for domain tests. Playwright for end-to-end tests.
- No auth library. No state library. No icon library. No animation library.

## Design system

- Fonts: Bricolage Grotesque for display. DM Sans for UI text.
- Colors: cream panels, deep maroon accents, dark green accept state, soft pastel gradients per wrap.
- Customer page: centered phone column, max width `30rem`. Fits a 390 × 844 phone. On desktop it stays a centered column.
- Florist page: maroon top arch, cream ticket cards, full width up to `64rem`, two-column request grid on large screens.
- Bouquet stage: layered back wrap, stems, front wrap. Each stem has a stable angle, scale, position, flip, and z-order.
- `public/fallback/` holds vector placeholders. A missing photo never shows a broken image icon.

## What is done

- [x] Matt Pocock skills installed (17) in `.agents/skills/` and tracked by `skills-lock.json`.
- [x] `AGENTS.md` and `docs/agents/*` set up.
- [x] Spec and build tickets in `.scratch/bouquet-builder/`.
- [x] Public GitHub repo created, description added, first commit pushed.
- [x] Neon project created on the free plan. Schema and seed data applied.
- [x] Photo prompt pack in `docs/ASSET-PROMPTS.md`.
- [x] Domain library: pricing, preview mode, stem grouping, deterministic bouquet layout.
- [x] API routes:
  - `GET /api/shop`
  - `POST /api/requests`
  - `GET /api/admin/shop`
  - `GET /api/admin/requests`
  - `PATCH /api/admin/requests/[id]`
  - `PATCH /api/admin/settings`
  - `POST /api/admin/flowers`
  - `PATCH /api/admin/flowers/[id]`
  - `DELETE /api/admin/flowers/[id]`
  - `PATCH /api/admin/wraps/[id]`
- [x] Customer builder UI: arrange step, details step, confirmation, polling, stock reconciliation, undo.
- [x] Florist UI: request cards, filters, Accept/Decline, settings for shop, wraps, flowers, stock, photos, add/delete.
- [x] 13 unit tests pass.
- [x] Manual browser checks passed for build, send, accept, and settings in the dev server.
- [ ] Full Playwright run on a production build. The last run failed because the Next dev overlay blocked clicks. The config now uses a production build.
- [ ] Finish background removal and optimize all 16 supplied PNGs.
- [ ] Visually tune the bouquet with real cutouts at 1, 2, 6, 13, and 20 stems.
- [ ] Reset test data before handoff.
- [ ] Update README status and push final commits.

## Image assets — current state

The user generated all 16 source PNGs with Antigravity and Nano Banana 3. They are in `public/flowers/` (10) and `public/wraps/` (6). The source PNGs have a grey studio background and a small sparkle mark. They need background removal before use.

The local script `scripts/process-assets.py` removes the background, drops small stray parts, trims and fits the art, and writes small transparent WebP files. It moves source PNGs to `assets-src/originals/` (ignored by Git).

At the time of this handoff, only `public/flowers/blush-rose.webp` was finished. The server restarted during the full run. `coral-peony.png` was still in `public/flowers/`.

Expected final files:

- `public/flowers/*.webp` — 512 × 512, transparent WebP.
- `public/wraps/*-front.webp` and `*-back.webp` — 720 × 1080, transparent WebP.

After the images are ready, update image paths from `.png` to `.webp` in:

- `scripts/db-setup.mjs`
- Existing rows in the `flowers` and `wraps` tables (run a SQL update or a reset script)

Do not commit the large original PNGs. `public/` should hold only WebP files, fallbacks, and app icons.

## What downloaded 977 MB?

The 977 MB file is the **BRIA RMBG 2.0 ONNX** background-removal model. It was downloaded by the Python package `rembg` from the official `danielgatis/rembg` GitHub release. It is cached locally at:

`C:\Users\Chauhan\.rembg\models\bria-rmbg\bria-rmbg.onnx`

It is not an image-generation model. It does not use an API or credits. It only cuts out the subject from the supplied images. The first run was slow because of this one-time model download. After that, the model is local.

## GitHub stars review

The starred repositories were reviewed on 29 Dec 2026. The full list is large and mostly focused on agent skills, video, and 3D scene tools.

Useful findings:

- `wrong-nebula/sculta`, `Bndrwe/bob`, `voyer-so/vork` — 3D modeling or rendering engines. Strong, but overkill for a 2D bouquet builder. Using them would add weight and complexity without helping the MVP.
- `gokayfem/shader-skills` — GLSL authoring skill. A small shader could add a soft moving light, but CSS radial gradients already give the warm studio feel at almost zero cost. Skip for now.
- `xikhar/papercraft` — papercraft style skill. The idea is useful, and the wrap layers already use paper textures. No code dependency needed.
- `21ar/open-ui`, `Leonxlnx/taste-skill`, `dembrandt/dembrandt-skills`, `INSANE0777/Awwwards-mcp` — design references and taste tools. Useful for review, not needed in the runtime bundle.
- `heroui-inc/heroui` — polished React UI kit, but it would pull the pages toward a generic component-library look. The custom design tokens are better for this brand.
- `CloudAI-X/threejs-skills` — not needed because Three.js is out of scope.
- `nateherkai/scroll-craft` — scroll-driven effects. Not useful for a single-screen builder.

Web search for existing bouquet builders found small hobby projects (`BloomBox`, `Digibouquet`, `BUILD-A-BOUQUET`, `flower-maker`, `bloomoji`). None is a drop-in fit for live stock, florist request handling, and a photo-real hand-tied preview. Reusing one would cost more time than the lean build here.

Decision: do not add a new runtime dependency from the star list. Use the time on the real cutout quality, warm wrap layering, and smooth motion.

## Decisions to keep in mind

- `getShop` only returns active, in-stock flowers. The customer page polls every 5 seconds and when the tab becomes visible.
- `withTransaction` uses row locks on the settings row, requested flowers, and the wrap. It rejects a request when stock or limits fail.
- Request stem data is stored as a JSON snapshot. Old requests keep old names, prices, photos, and wrap names.
- Custom flower photos are stored as data URLs in the flower row. Limit: 1.5 MB per file. This avoids a file server and works on serverless hosts. It is a trade-off for the MVP.
- The admin page is open on purpose. `/florist` has `noindex`.
- Do not commit `.env.local`. It holds the Neon connection string. The repo is public.
- No auth cookie or PIN code exists in the app.

## Commands

```bash
npm install
npm run db:setup
npm run dev
npm run typecheck
npm test
npm run build
npm run test:e2e
```

The local network did not resolve the Neon hostname. `src/lib/db.ts` resolves the Neon host with public DNS and connects by IP with the original host in TLS SNI. This works on the local machine and on normal networks.

## Known issues and watch points

1. `scripts/process-assets.py` was interrupted by a server restart. Resume or rerun only the unfinished files.
2. Playwright config starts a production build on port 3100. The earlier failure was caused by the Next dev overlay, not by app logic.
3. The dev server regenerates the `nextjs-agent-rules` block in `AGENTS.md`. Keep that block in commits so the working tree stays clean.
4. The full-page settings screen is long on a phone. That is fine, but keep tap targets and spacing tight.
5. After tests, the Neon database has test requests and changed stock. Add `scripts/db-reset.mjs`, run it, and verify clean seed data.
6. If the real wrap images need position tuning, adjust `.bouquet-wrap-front`, `.bouquet-wrap-back`, and stem slot ranges in `src/lib/bouquet.ts`. Check 1, 2, 6, 13, and 20 stems on 360 × 800 and 390 × 844 screens.
7. If the bouquet stage jumps when moving to the details step, keep the stage height stable or use a view-transition-safe layout.

## Next steps

1. Check the unfinished background removal output. Use Daytona if available for the heavy CPU work. Otherwise process a small batch at a time.
2. Update seed paths and database rows to `.webp`. Verify all 16 images load.
3. Open the app in Playwright on 390 × 844 and 1440 × 900. Take screenshots of 0, 1, 2, 6, 13, and 20 stems, each wrap, details, confirmation, florist requests, accepted, declined, and settings.
4. Tune the bouquet stage with real art:
   - Full bouquet fills the top of the wrap.
   - Greenery spreads to the edges.
   - Focal blooms sit in the middle.
   - No stem is clipped outside the stage.
   - Wrap front covers the stem ends.
5. Add small, tasteful motion:
   - Stem pop-in with a soft settle.
   - Smooth re-layout of stems after each tap.
   - Soft chip press and selected ring.
   - Gentle sheet rise.
   - Respect reduced motion.
6. Run `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:e2e`.
7. Use the `code-review` skill on the diff. Fix all real findings.
8. Reset the demo database. Run the app. Update `README.md` status. Commit and push with a clear message.
