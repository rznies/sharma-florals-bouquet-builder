# Sharma Florals Bouquet Builder — MVP Spec

## Goal

A customer builds a bouquet from shop stock. The customer sees each stem and the price change at once. The customer sends a request with a card message, name, and phone number. The florist accepts or declines the request from a phone. The florist changes flowers, stock, wraps, fees, and stem limits in one settings page.

## Scope

### In scope

- One customer page at `/`.
- One florist page at `/florist`.
- No customer account.
- No florist account or PIN. The `/florist` page is open.
- No payment.
- No delivery booking.
- Neon Postgres for data.
- Polling for live changes. No WebSocket.

### Out of scope

- Payments, refunds, coupons, delivery slots, addresses, notifications, reports, roles, multi-shop support.
- Custom wrap upload. The shop can enable, disable, or rename the three supplied wraps.

## Customer page

### Top

- Shop name wordmark.
- Price pill: `13 stems · Classic preview · Rs 1,250`.
- Stem count and price change on each add or remove.

### Bouquet stage

- The stage shows each stem as a real-looking flower cutout.
- A stem is one visible flower from the selected flower type.
- Greenery and fillers sit at the outer positions. Focal flowers sit in the center.
- Each stem has a different position, angle, scale, and flip. The layout is deterministic.
- 0 stems: empty wrap and a short helper text.
- 1 to 2 stems: Petite preview.
- 3 or more stems: Classic preview.
- The wrap has a back layer behind the flowers and a front layer in front of the stems.

### Bottom sheet: arrange step

- A row of round flower chips. Each chip has a flower photo and a plus badge.
- The selected chip has a maroon ring.
- A tap adds one stem of that flower.
- The caption shows `<Flower name> · Rs <price> each`.
- The fee line shows `Arranging and wrap Rs <fee>`.
- A quiet `Undo` button removes the last added stem.
- A chip is disabled when the flower is out of stock or the stem limit is reached.
- The `Continue` button is disabled when the stem count is below the minimum.

### Bottom sheet: details step

- Wrap selector: only enabled wraps.
- Card message: optional, maximum 180 characters.
- Customer name: required, maximum 80 characters.
- Phone: required, 10-digit Indian mobile number.
- The sheet shows the stem count, subtotal, arranging fee, and total.
- `Send request` sends the request.
- A second tap while sending is ignored.

### Confirmation

- The page shows: `Sent to Sharma Florals. They will confirm soon.`
- The page shows the request summary and the card message.

## Bouquet limits

- The shop sets minimum and maximum stems.
- Defaults: minimum 1, maximum 20. The MVP caps both at 20 so the bouquet stage stays readable.
- The server enforces both limits.

## Pricing

- Each flower has a price in paise.
- The arranging fee is a flat fee in paise. Wraps are included.
- The subtotal is the sum of stem prices.
- The total is the subtotal plus the arranging fee when the stem count is greater than zero.
- The client shows a preview total. The server recalculates the total when it receives a request.

## Stock rules

- A flower is visible to customers when it is active and has stock greater than zero.
- When a customer sends a request, the server reserves the stems in one database transaction. Stock goes down at once.
- If the request cannot be fulfilled, the server rejects it and does not change stock.
- If the florist accepts the request, stock stays down.
- If the florist declines the request, stock goes back up.
- A flower with zero stock disappears from the customer page at the next poll.
- If stock drops below the customer cart quantity, the page lowers the cart quantity and shows a short notice.
- When the florist changes stock in settings, the client sends the stock value it loaded and the new value. The server locks the flower row and applies the difference to the live stock. This keeps a reservation made after the settings page loaded.

## Florist page

### Requests

- Newest request first.
- Each card shows: `New request`, total, bouquet preview, stem list grouped by flower, wrap, card message, customer name, phone, and time.
- Buttons: `Accept` and `Decline`.
- Accept changes the button to `Accepted` with a check.
- Decline changes the button to `Declined`.
- A card with a final status cannot change again.
- The page polls for new requests.

### Settings

- Shop name.
- Arranging fee in rupees.
- Minimum and maximum stems.
- Flowers: name, price, stock, role, photo, active status. Add, edit, and delete.
- Wraps: name and active status.
- Custom flower photo upload accepts PNG, WebP, or JPG, up to 1.5 MB. The MVP stores the photo as a data URL in the flower row. This avoids a file storage service.
- Zero stock hides the flower from customers even when it is active.
- The server checks all input.

## Data

- `settings`: one row.
- `flowers`: name, slug, price in paise, stock, image path, role, active flag, sort order.
- `wraps`: name, slug, image paths, active flag, sort order, background colors.
- `requests`: customer fields, wrap snapshot, stem snapshot, price snapshot, status, timestamps.

A request stores a snapshot. Later changes to flower price, photo, or name do not change an old request.

## Stack

- Next.js 16 App Router, React 19, TypeScript.
- Tailwind CSS 4 with custom design tokens.
- Neon Postgres on the free plan with `pg`.
- Zod for request validation.
- Vitest for domain tests and Playwright for the main flows.

## Look

- Cream panels, deep maroon accents, dark green accept state.
- Bricolage Grotesque for display text. DM Sans for body text.
- Wrap styles select a soft pastel background.
- The customer page looks like a centered phone column on all screens. Maximum width is 30rem.
- The florist page uses the full width up to 64rem.
- Touch targets are at least 44 px.
- No horizontal page scroll. The chip rail may scroll sideways.
- Respect reduced-motion settings.

## Assets

- Flower cutouts: `public/flowers/<slug>.webp`.
- Wrap layers: `public/wraps/<style>-front.webp` and `<style>-back.webp`.
- Prompt file: `docs/ASSET-PROMPTS.md`. It describes the original PNG output. The build script `scripts/process-assets.py` converts the source PNGs to small transparent WebP files.
- If an image is missing, show a designed fallback. Do not show a broken image icon.
- The customer page polls a small shop version hash every 5 seconds. It fetches the full shop payload only when the version changes. Hidden tabs do not poll.

## Acceptance

- A customer can build a bouquet with 1, 2, 6, 13, and 20 stems.
- The pill updates on every tap.
- Petite and Classic previews use different layouts.
- Each wrap changes the bouquet wrap and the background.
- A request appears on the florist page after it is sent.
- Stock goes down on send. Stock goes up on decline.
- A flower with zero stock disappears from the customer page after polling.
- The florist can change fees, limits, flowers, stock, photos, and wraps.
- The build passes type check, unit tests, and the end-to-end flow.
- The README gives local setup steps, Neon setup steps, and deployment notes.
