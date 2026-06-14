# Payment Feature Implementation - TODO Tracker

- [x] Inspect repository for recovery sources (git/history/backups) - blocked by missing tools/history.
- [x] Inspect existing payment helper module: backend/payment_admin_utils.py.
- [x] Inspect backend/app.py for any non-payment changes - ensure trading/websocket/algo logic unchanged except init_payment_schema import.
- [ ] Implement payment endpoints in backend/app.py:
  - [ ] POST /api/payments/request
  - [ ] GET /api/payments/admin/pending
  - [ ] POST /api/payments/admin/approve
  - [ ] POST /api/payments/admin/reject
- [ ] Implement Pricing modal + submit UI in frontend/src/pages/PricingPage.jsx.
- [ ] Add admin page UI: frontend/src/pages/AdminPaymentsPage.jsx.
- [ ] Add route in frontend/src/App.jsx for /admin/payments.
- [ ] Verify build + lint (dev server) and check endpoints manually.

