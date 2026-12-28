# 04: Shop read API and send request

**What to build:** Server routes for shop data and atomic request creation.

**Blocked by:** 01.

**Status:** ready-for-agent

- [ ] `GET /api/shop` returns settings, active wraps, and active in-stock flowers.
- [ ] `POST /api/requests` checks input, limits, prices, and stock.
- [ ] Request creation reserves stock in one transaction.
- [ ] The response contains the saved request.
- [ ] Errors use plain customer-safe messages.
