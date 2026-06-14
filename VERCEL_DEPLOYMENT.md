# VERCEL_DEPLOYMENT.md

## Frontend setup (Vite + React)
1. Build the frontend:
   - `cd frontend`
   - `npm run build`
2. Deploy the `frontend` folder to Vercel (Vite build).
3. Ensure Vite env vars are set in Vercel.

## Required Vercel Environment Variables (Frontend)
- `VITE_BACKEND_URL` *(preferred)*: Full backend base URL, e.g. `https://your-backend.com`
- `VITE_API_BASE` *(fallback used by some helper code)*: Same as above; used if `VITE_BACKEND_URL` is not set.

These are used by `frontend/src/config/apiBase.js` via:
- `getApiBaseUrl() = import.meta.env.VITE_BACKEND_URL || import.meta.env.VITE_API_BASE || ''`

## Backend URL configuration
- Backend should expose the following routes (used by frontend):
  - `/status`
  - `/start-algo`, `/stop-algo`
  - `/api/payments/request`
  - `/api/payments/admin/pending`
  - `/api/payments/admin/approve`
  - `/api/payments/admin/reject`
  - `/api/contact-request`
  - `/api/custom-strategy` and `/api/custom-strategy/admin`
  - Socket.IO namespace/events: `market_event` (connects to backend root)

## Production testing checklist
- [ ] Run `npm run build` in `frontend`
- [ ] Locally preview production build: `npm run preview`
- [ ] Verify API calls hit the correct backend base URL (check browser Network tab)
- [ ] Verify Socket.IO connection succeeds (no mixed-content / CORS issues)
- [ ] Verify payments and admin payment flows work
- [ ] Verify smartapi login route works end-to-end (if enabled)

