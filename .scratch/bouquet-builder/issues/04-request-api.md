# 04: Shop read API and send request

**What to build:** Server routes for shop data and atomic request creation.

**Blocked by:** 01.

**Status:** ready-for-agent

- [x] `GET /api/shop` returns settings, active wraps, and active in-stock flowers.
- [x] `POST /api/requests` checks input, limits, prices, and stock.
- [x] Request creation reserves stock in one transaction.
- [x] The response contains the saved request.
- [x] Errors use plain customer-safe messages.
