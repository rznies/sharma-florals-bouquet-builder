# Sharma Florals Bouquet Builder

A warm, phone-first bouquet builder for small flower shops.

Customers pick flowers from live shop stock, watch the bouquet grow, and send one request with a card message. The florist accepts or declines each request and manages stock, prices, photos, wraps, fees, and stem limits in one simple page.

## Status

**In progress — MVP build.**

| Part | Status |
|---|---|
| Product spec and tickets | Done |
| Photo prompt pack | Done |
| Neon project and schema | In progress |
| Customer bouquet builder | Planned |
| Florist requests and settings | Planned |
| Tests | Planned |
| Deployment | Planned |

## What is in the MVP

- Customer page at `/` with live stem count, price, bouquet preview, and wrap choice.
- Petite preview for 1 to 2 stems. Classic preview for 3 or more stems.
- Request form with card message, name, and phone number.
- Open florist page at `/florist` with request cards and Accept / Decline.
- Settings for shop name, arranging fee, stem limits, flowers, stock, photos, and wraps.
- Stock reservation on send. Stock return on decline.
- No customer accounts, no payments, and no delivery booking.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4
- Neon Postgres on the free plan
- Zod
- Vitest and Playwright

## Local setup

1. Install Node.js 20.9 or later.
2. Install packages:

   ```bash
   npm install
   ```

3. Copy the environment example and add your Neon connection string:

   ```bash
   cp .env.example .env.local
   ```

4. Create the database tables and seed data:

   ```bash
   npm run db:setup
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open `http://localhost:3000` for the customer page and `http://localhost:3000/florist` for the florist page.

## Image assets

The app expects transparent PNG cutouts in `public/flowers/` and `public/wraps/`.

The full Nano Banana 3 prompt pack and file instructions are in [`docs/ASSET-PROMPTS.md`](docs/ASSET-PROMPTS.md). The app shows clean fallbacks until the images are added.

## Docs

- [MVP spec](.scratch/bouquet-builder/spec.md)
- [Build tickets](.scratch/bouquet-builder/issues)
- [Photo prompt pack](docs/ASSET-PROMPTS.md)
- [Agent workflow](AGENTS.md)

## License

MIT
