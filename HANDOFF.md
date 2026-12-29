# HANDOFF

This file is the working memory for the next agent or developer. Read it before you change the project. Update it after each major decision or milestone.

## Project

- Name: Sharma Florals Bouquet Builder.
- Repo: https://github.com/rznies/sharma-florals-bouquet-builder (public).
- Local path: `E:\mine\opencode\website\flourist`.
- Goal: A warm, phone-first MVP for a small flower shop. Customers build a bouquet from live stock and send a request. The florist accepts or declines and manages one simple shop page.
- Current phase: MVP built, real images integrated, tests passing. Final review fixes and handoff remain.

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
- [x] 16 unit tests pass.
- [x] All 5 Playwright flows pass on a production build.
- [x] All 16 supplied PNGs processed to transparent WebP (flowers 512 × 512, wraps 720 × 1080). Source PNGs moved to `assets-src/originals/`.
- [x] Image paths updated to `.webp` in seed data and Neon rows.
- [x] Bouquet tuned with real cutouts at 0, 1, 2, 6, 13, and 20 stems. Wrap lowered and widened; stems sit higher and are larger.
- [x] Soft motion added: stem pop-in, smooth re-layout, chip ring pop, halo breathing, smooth background color change.
- [x] Florist mobile header made compact. A request card with 8 flower types fits in a 390 × 844 viewport (card height ~455 px).
- [x] Desktop chip rail bug fixed: removed centred flex alignment that clipped the first chip.
- [x] Zod upgraded to 4.6.7. `npm audit --omit=dev` reports 0 vulnerabilities.
- [x] README updated with status, screenshots, tests, and docs. Screenshots saved in `docs/screenshots/`.
- [x] LICENSE (MIT) added.
- [x] Progress pushed to GitHub in commit `f699441`.
- [x] Two-axis code review (Standards + Spec) findings handled. See the review section below.
- [x] Reset test data after the last Playwright run (run `npm run db:reset` one last time before handoff).
- [x] Final HANDOFF/README update and push.

## Image assets — current state

The user generated all 16 source PNGs with Antigravity and Nano Banana 3. They are in `public/flowers/` (10) and `public/wraps/` (6). The source PNGs have a grey studio background and a small sparkle mark. They need background removal before use.

The local script `scripts/process-assets.py` removes the background, drops small stray parts, trims and fits the art, and writes small transparent WebP files. It moves source PNGs to `assets-src/originals/` (ignored by Git).

Status: **done**. `blush-rose` was processed with `bria-rmbg`. The other 15 images were processed with `u2netp` (fast, clean results). All 16 WebP files exist and are referenced by the app.

Final files:

- `public/flowers/*.webp` — 512 × 512, transparent WebP.
- `public/wraps/*-front.webp` and `*-back.webp` — 720 × 1080, transparent WebP.

Paths are `.webp` in `scripts/seed-data.mjs` and in the Neon tables.

Do not commit the large original PNGs. `public/` holds only the 16 WebP files and fallback SVGs. The original PNGs are in `assets-src/originals/` (ignored by Git).

The processing script now defaults to `u2netp` for speed. Set `REMBG_MODEL=bria-rmbg` if you want the larger model. The script skips a PNG when its `.webp` already exists.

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

1. Playwright config starts its own production build on port 3109 (`reuseExistingServer: false`). Do not start another Next dev server in this folder at the same time; Next 16 allows one dev server per folder.
2. The dev server regenerates the `nextjs-agent-rules` block in `AGENTS.md`. Keep that block in commits so the working tree stays clean.
3. The full-page settings screen is long on a phone. That is fine for the MVP; tap targets and spacing are tight.
4. After tests, the Neon database has test requests and changed stock. Run `npm run db:reset` after Playwright to restore clean demo data.
5. The florist page has no login by explicit user choice. Do not add a PIN or auth flow without a new decision from the user.
6. Camera/wrap position: `.bouquet-wrap-front` uses `height` plus `scaleX`. Stem slots use x radius 29, y radius 17.5, centre y 40. Re-test 1, 2, 6, 13, and 20 stems if you change either.
7. `vitest.config.mts` limits Vitest to `src/**/*.test.ts`, so Playwright files in `tests/` are not picked up by Vitest.
8. `npm run db:setup` creates tables and seeds only missing rows. Use `npm run db:reset` to overwrite stock, prices, wraps, and requests.

## Code review results handled

Two independent sub-agents reviewed the work: Standards (code quality, security, UX) and Spec (MVP requirements).

Standards findings fixed:

1. Zod 4 `.partial()` kept `active` default on update. The base schema now has no default; only create defaults `active` to true. Covered by `src/lib/__tests__/schema.test.ts`.
2. Stale "Save flower" stock could overwrite live reservations. Stock edits now send `expectedStock` (the loaded value). The server locks the row and applies the difference to live stock. The client sends stock only when the input changed. Normal name/price edits never touch stock.
3. TLS now checks the Neon certificate (`rejectUnauthorized: true`). DNS uses a local `Resolver` with SNI intact. Scripts share `scripts/db-client.mjs`.
4. Last-active-wrap guard is now inside one transaction with row locks.
5. Ticket card notches are no longer clipped (`overflow-hidden` removed).
6. Inputs use 16 px text on phones to stop iOS zoom.
7. Hidden tabs no longer poll. Polling now calls `/api/shop/version` (32-byte hash) and fetches `/api/shop` only when the hash changes.
8. Duplication removed: shared row types (`FlowerRow`, `WrapRow`, `SettingsRow`), shared DB pool helper, shared flower draft validation, and `previewMode` is reused by the bouquet layout.

Spec findings fixed:

1. Photo limit: spec now matches the lean MVP (PNG/WebP/JPG, max 1.5 MB, stored as data URL). This avoids a storage bucket.
2. Touch targets raised to 44 px: tabs, toggles, compact fields, filter pills, and the customer-view link.
3. Stem limit capped at 20 in both schema and settings UI. Raw Zod messages are replaced with friendly text.
4. Confirmation now uses the frozen sent snapshot for the pill and bouquet. A last-stem reservation can no longer flip the confirmation to 0 stems or show a stock toast.
5. Confirmation shows the full card message (no line clamp).
6. The empty-wrap helper text shows whenever the stage has zero stems. The details step warns and disables send if stock drops below the minimum.
7. README now has full Neon setup steps.
8. The stock test no longer leaves a pending request. Five e2e flows pass: accept, decline/stock return, zero-stock hide, live polling, and last-stem confirmation.

Kept as small useful extras: request status filter pills, JPEG photo support, the last-active-wrap guard, and the stock delta protocol.

## Current screenshots

- `docs/screenshots/customer-bouquet.png` — 13-stem Classic bouquet, Blush wrap, phone.
- `docs/screenshots/florist-request.png` — florist ticket card, phone.
- `docs/screenshots/florist-settings.png` — shop settings, phone.
- `docs/screenshots/desktop.png` — desktop customer view.

Scratch screenshots are in `.scratch/bouquet-builder/screenshots/` (ignored by Git).

## Next steps

1. All automated checks are green. Last verified: typecheck pass, 16 unit tests pass, 5 Playwright flows pass, build pass.
2. Before you show the app, run `npm run db:reset`. Confirm 10 flowers, 3 wraps, full stock, and no requests.
3. When the user approves live hosting, deploy to a free Node host (Vercel or similar). Add `DATABASE_URL` as an environment secret. Do not buy a domain or add a paid plan without permission.
4. After deployment, open `/` and `/florist` on a real phone. Check one full send, accept, and decline flow.
5. If you need to change bouquet art or layout, re-run the 1 / 2 / 6 / 13 / 20 stem visual check on 360 × 800 and 390 × 844 screens.

## Review history

- Commit `6246ab2`: scaffold, spec, tickets, installed skills.
- Commit `f699441`: full MVP, real WebP assets, tests, README, screenshots.
- Review fixes after `f699441`: schema defaults, stock delta safety, TLS verify, transactional wrap guard, polling hash, touch targets, confirmation snapshot, settings dirty-state preservation, test isolation, plus 3 extra tests.
