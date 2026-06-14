# TODO - Payment Feature Implementation (Manual UPI)

## Step 0: Confirmed scope
- Payment feature only.
- No changes to Market WebSocket, Live Market Dashboard, Algo start/stop, AWS, Authentication, Existing APIs.

## Step 1: Backend
- [x] Add SQLite setup and create tables: payment_requests (+ user_subscriptions for activation details).
- [ ] Add endpoints:
  - [ ] POST `/api/payments/request`
  - [ ] GET `/api/payments/admin/pending`
  - [ ] POST `/api/payments/admin/approve`
  - [ ] POST `/api/payments/admin/reject`

## Step 2: Frontend - Pricing flow
- [ ] Update `frontend/src/pages/PricingPage.jsx` cards/buttons to open payment modal.
- [ ] Implement modal UI:
  - [ ] show Plan Name + Plan Price
  - [ ] show uploaded QR image
  - [ ] show UPI ID `777adityabhatt@okaxis`
  - [ ] show instruction text
  - [ ] after payment: show UTR input + optional screenshot upload
  - [ ] submit via backend request endpoint

## Step 3: Frontend - Admin page
- [ ] Create `frontend/src/pages/AdminPaymentsPage.jsx` to list pending payments with approve/reject.
- [ ] Add route in `frontend/src/App.jsx` for `/admin/payments`.

## Step 4: Assets
- [ ] Add payment QR image into frontend app (or reference existing uploaded asset) and ensure correct import.

## Step 5: Testing
- [ ] Run backend and frontend.
- [ ] Submit a payment request and verify admin list.
- [ ] Approve/reject and verify backend responses.


