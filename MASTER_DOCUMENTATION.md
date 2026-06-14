# TradeMind AI Trading Dashboard — Master Enterprise Documentation

> **Scope:** This document describes the full **TradeMind AI Trading Dashboard** project: architecture, configuration, APIs, SmartAPI integration, deployment, and troubleshooting.

---

# TradeMind AI

## Project Overview

- **Purpose of the platform:** A control-plane dashboard to start/stop a remote trading algorithm and monitor its operational status.
- **Key features:**
  - Start/Stop remote `algo.py` via backend control endpoints.
  - Pollable backend `/status` for operational state.
  - Pricing & subscription UI.
  - Custom strategy request system.
  - Contact request system.
  - SmartAPI integration (login + token/session management in backend; market ticks streamed via Socket.IO in the streamer).
  - Email notifications for custom strategy and contact requests.
- **User workflows:**
  - Operator starts algorithm → backend triggers AWS SSM → EC2 runs `algo.py` → logs in `output.log`.
  - Operator monitors status via polling.
  - Users submit custom strategies / contact requests.
  - Users log in to SmartAPI through the SmartAPI login route.

## Features

- Authentication
- Dashboard
- Strategies
- Custom Strategy Requests
- AI Signals (UI placeholders / future)
- Portfolio (UI placeholder / future)
- VPS Monitoring (UI simulation)
- Logs
- SmartAPI Integration
- Pricing & Subscription
- Admin Features
- Email Notifications
- Contact Request System

---

# Project Structure

Repository layout:

```text
trademind-ai-trading-dashboard/
  README.md
  TODO.md
  TODO_PAYMENT.md
  MASTER_DOCUMENTATION.md

  backend/
    app.py
    _smartapi_streamer.py
    requirements.txt
    key.pem
    data/
      trademind_ai.sqlite
    logs/
      <date>/app.log
    payment_admin_utils.py
    payment_repository.py
    custom_strategy_repository.py
    contact_request_repository.py

  frontend/
    package.json
    vite.config.js
    index.html
    tailwind.config.js
    postcss.config.js
    src/
      main.jsx
      App.jsx
      context/
        AuthContext.jsx
      pages/
        AuthPage.jsx
        DashboardPage.jsx
        TradingDashboardPage.jsx
        SmartApiLoginPage.jsx
        PricingPage.jsx
        PricingPaymentModal.jsx
        AdminPaymentsPage.jsx
        AdminCustomStrategyPage.jsx
        LogsPage.jsx
        (other pages...)
      components/
        Sidebar.jsx
        Topbar.jsx
        auth/
          LoginForm.jsx
          RegisterForm.jsx
          (other auth components...)
        dashboard/
          market/
            charts/
            components/
      services/
        algoService.js
        brokers/
        marketData/
        paymentService.js
      stores/
        marketStore/
```

---

# Frontend Architecture

## React
- SPA built with **React 18**.
- Styling with **Tailwind CSS**.

## Routing
- **react-router-dom** drives page navigation.

## Context Providers
- `AuthContext` provides user/auth state across protected pages.

## State Management
- Local component state (via React `useState`).
- Zustand is not present in current `package.json`.

## UI Components
- Sidebar / Topbar layout components.
- Pricing page + pricing modal.
- Trading dashboard page with start/stop controls.

## API Communication Flow
- Frontend calls backend using `fetch` (see `frontend/src/services/algoService.js`).
- Backend base URL is configurable via `import.meta.env.VITE_API_BASE`.

---

# Backend Architecture

## Flask
- Backend is a Flask app (`backend/app.py`).
- Enables CORS for the frontend.
- Uses Socket.IO for market streaming payload events.

## API Endpoints
- `GET /status`
- `POST /start-algo`
- `POST /stop-algo`
- `POST /api/smartapi/login`
- Custom strategy and contact request routes
- Payments routes (request/admin approve/reject/pending)

## Database Layer
- SQLite database stored at `backend/data/trademind_ai.sqlite`.
- Repositories write/read from SQLite.

## Email Service
- SMTP-based email sending via Python `smtplib`.
- Email is best-effort: failures don’t necessarily break user actions.

## Authentication
- Frontend uses Firebase Auth.
- Backend endpoints typically trust frontend-auth context at present (no JWT validation in backend code shown).

## SmartAPI Integration
- Backend supports a SmartAPI login route.
- Market data streaming is performed in the websocket streamer module.

---

# Database Documentation

SQLite tables (as used in repositories):

## `custom_strategy_requests`
Purpose: store user-submitted custom trading strategy requests.

Fields:
- `id`
- `submitted_at`
- `status`
- `full_name`
- `email`
- `mobile_number`
- `strategy_description`
- `capital`
- `maximum_drawdown`
- `maximum_trades_per_day`
- `daily_loss_limit`
- `broker_name`
- `broker_api_key`
- `broker_login_pin`
- `broker_secret_token`

## `contact_requests`
Purpose: store contact request submissions.

Fields:
- `email`
- `phone_number`
- `submitted_at`

## Relationships and storage details
- Custom strategy and contact request repositories write directly to SQLite.
- SmartAPI/market streaming uses tokens and socket events (not persisted in SQLite in current scaffold).

---

# API Documentation

> **Note:** This section documents every backend route implemented in `backend/app.py`.

## Status
- **Method:** GET
- **Route:** `/status`
- **Request payload:** none
- **Response payload:** current in-memory `AlgoStatus` object.
- **Purpose:** poll algo running state.

## Algo Control
### Start
- **Method:** POST
- **Route:** `/start-algo`
- **Request payload:** optional instance IDs (implementation supports instance selection via env/request; current UI calls without body).
- **Response payload:**
  - success: `{ ok: true, status: {...} }`
  - failure: `{ ok: false, error: str(e), status: {...} }`
- **Purpose:** trigger remote `algo.py` via AWS SSM.

### Stop
- **Method:** POST
- **Route:** `/stop-algo`
- **Request payload:** optional instance IDs
- **Response payload:**
  - success: `{ ok: true, status: {...} }`
  - failure: `{ ok: false, error: str(e), status: {...} }`
- **Purpose:** stop remote `algo.py`.

## SmartAPI Login
- **Method:** POST
- **Route:** `/api/smartapi/login`
- **Request payload:**
  - `clientCode` (required)
  - `password` (required)
  - `otp` (required) — manual OTP provided by frontend
- **Response payload:**
  - success: `{ success: true, message: "Login successful" }`
  - failure: `{ success: false, message: "<actual error>" }`
- **Purpose:** create SmartAPI session and start websocket streamer.

## Custom Strategy
### Submit
- **Method:** POST
- **Route:** `/api/custom-strategy`
- **Request payload:** strategy fields (see frontend form)
- **Response payload:**
  - success: `{ ok: true, request_id: <id> }`
  - failure: `{ ok: false, error: str(e) }` (or 400 on validation)
- **Purpose:** store strategy request + email notification.

### Admin List
- **Method:** GET
- **Route:** `/api/custom-strategy/admin`
- **Request payload:** none
- **Response payload:**
  - success: `{ ok: true, requests: [...] }`
  - failure: `{ ok: false, error: str(e) }`

## Contact Request
### Submit
- **Method:** POST
- **Route:** `/api/contact-request`
- **Request payload:** `email`, `phone_number`
- **Response payload:**
  - success: `{ ok: true, request_id: <id> }`
  - failure: `{ ok: false, error: str(e) }`

## Payments
Routes implemented in backend:
- `POST /api/payments/request`
- `GET /api/payments/admin/pending`
- `POST /api/payments/admin/approve`
- `POST /api/payments/admin/reject`

> Payment payloads and semantics are implemented in repository/util modules and used by frontend payment UI.

---

# Authentication Flow

## Login / Registration
- Handled by frontend using Firebase Authentication.

## Firebase Authentication
- The frontend uses Firebase SDK (see `frontend/src/firebase/config.js`).

## Protected Routes
- Frontend wraps protected UI in components such as `ProtectedRoute`.

---

# SmartAPI Integration

## Login Flow
1. Frontend collects `clientCode`, `password`, and `otp`.
2. Frontend calls `POST /api/smartapi/login`.
3. Backend loads `SMARTAPI_API_KEY` from `.env`.
4. Backend imports SmartAPI SDK and calls:
   - `smart.generateSession(clientCode, password, otp)`
5. Backend extracts tokens from the response.
6. Backend starts websocket streamer in background thread.

## Session Generation
- Uses SmartAPI SDK `generateSession`.
- Backend validates presence of tokens (`jwtToken`, `refreshToken`, `feedToken`).

## Market Data Usage
- Streamer emits `market_event` payloads via Socket.IO.
- Frontend consumes those events to render live charts/widgets.

## Error Handling
- Backend returns JSON error objects instead of unhandled HTTP 500.
- For SmartAPI failures, backend logs full traceback and includes SmartAPI response details where possible.

---

# Email Notification System

## SMTP configuration
- Uses environment variables:
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
  - `SMTP_USE_TLS`
  - `SMTP_FROM`

## Gmail App Password setup
- For Gmail SMTP, configure `SMTP_PASS` as a Gmail App Password.

## Email destinations
- Custom Strategy emails go to `CUSTOM_STRATEGY_EMAIL` (default fallback exists in code).
- Contact request emails go to the same configured destination.

## Custom Strategy emails
- Best-effort: request is still stored even if email sending fails.

## Contact Request emails
- Best-effort: request is still stored even if email sending fails.

---

# Environment Variables

## Required variables
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_USE_TLS`
- `SMTP_FROM`
- `CUSTOM_STRATEGY_EMAIL`
- `SMARTAPI_API_KEY`

## Additional environment variables found in project (from backend config)
- `EXEC_MODE` (default: `ssm`)
- `SSM_INSTANCE_ID`
- `EC2_INSTANCE_ID` (backward compatibility)
- `AWS_REGION` (default: `ap-south-1`)
- `SSM_DOCUMENT_NAME` (default: `AWS-RunShellScript`)
- `ALGO_REMOTE_DIR` (default: `/home/ubuntu/TRADING-ALGO-INDICATOR`)

> Backend loads `backend/.env` via `dotenv`.

---

# Deployment Guide

## Frontend setup
1. `cd frontend`
2. `npm i`
3. `npm run dev` (or `npm run build`)

## Backend setup
1. `cd backend`
2. Create venv (recommended)
3. `pip install -r requirements.txt`
4. Create `backend/.env` from template (see `backend/.env.template` if present)
5. `python app.py`

## Environment configuration
- Set `SMARTAPI_API_KEY` and SMTP credentials.
- Set `SSM_INSTANCE_ID`, `AWS_REGION`, `ALGO_REMOTE_DIR`.

## Database initialization
- SQLite file is at `backend/data/trademind_ai.sqlite`.
- Tables are initialized by repository init functions (e.g., payment schema init).

## Production deployment steps
- Run Flask behind a process manager (e.g., systemd) and configure logging to file.
- Use HTTPS via reverse proxy.
- Ensure AWS credentials are available to the backend environment running AWS CLI calls.

---

# Security Notes

- **Credential handling:** never commit `.env` files.
- **SMTP security:** use Gmail App Password; avoid plaintext storage.
- **Firebase security:** rely on Firebase security rules for data access.
- **API key protection:** keep `SMARTAPI_API_KEY` out of frontend.
- **Production recommendations:**
  - avoid `chmod 777` in production (already noted in existing docs)
  - add request authentication for admin routes
  - add rate limiting to start/stop endpoints

---

# Troubleshooting

## SmartAPI login failures
- Symptom: backend returns `AB1050` / `Invalid totp and client combination`.
- Causes:
  - frontend-provided OTP doesn’t match SmartAPI expected OTP for that `clientCode`.
  - wrong OTP input field, expired OTP, or mismatched credentials.
- Fix:
  - ensure frontend OTP is computed from the correct TOTP secret for that client.
  - verify `SMARTAPI_API_KEY` is correct.

## SMTP failures
- Symptom: emails not delivered.
- Causes:
  - wrong SMTP_HOST/PORT/USER/PASS
  - Gmail app password misconfigured
- Fix:
  - validate SMTP connectivity
  - confirm `SMTP_USE_TLS` value

## Database issues
- Symptom: repository calls fail.
- Fix:
  - ensure SQLite file exists under `backend/data/`
  - run schema init logic (repository initializers)

## Route issues
- Symptom: route returns 404.
- Fix:
  - confirm Flask process is started from correct working directory
  - confirm route exists in `backend/app.py`

## Frontend build issues
- Symptom: npm build fails.
- Fix:
  - run `npm i`
  - clear npm cache and reinstall dependencies

---

# Future Improvements

- WebSocket live streaming of EC2 `output.log` into the UI.
- Proper backend status reconciliation (process existence checks / log parsing).
- Production-grade admin auth.
- Centralized error formatting for all endpoints.
- Token refresh and session lifecycle management for SmartAPI.

---

# Complete Technology Stack

## Frontend
- React
- React Router
- Vite
- Tailwind CSS
- Framer Motion
- Lucide React
- ApexCharts (and React ApexCharts)
- Firebase SDK
- Socket.IO Client
- React Hot Toast

## Backend
- Python
- Flask
- Flask-CORS
- boto3
- botocore
- psutil
- python-dotenv (dotenv)
- flask_socketio
- SmartAPI SDK (installed as `SmartApi` module on the runtime environment)
- pyotp (optional/used in debug; SmartAPI login uses manual OTP as configured)
- SQLite (via repository code)
- smtplib (SMTP)

## Database
- SQLite

## Third-Party Services
- Firebase Authentication
- Angel One SmartAPI
- Gmail SMTP
- AWS SSM
- AWS EC2
- WebSocket streaming via Socket.IO

## Infrastructure & Dev Tools
- Git
- GitHub (implied)
- VS Code
- npm
- Python
- Vite

---

## Documentation update report
- Documentation file modified: `MASTER_DOCUMENTATION.md`
- Number of sections added/updated: **20+**
- Full technology stack discovered: listed above

