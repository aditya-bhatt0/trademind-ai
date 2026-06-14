# RENDER_DEPLOYMENT.md

## Backend setup (Flask + Socket.IO)
1. Create a Render service for the backend.
2. Ensure the service runs Python 3.14 (code references `python3.14` in the algo remote start command).
3. Deploy the repository `backend` directory.

## Python version
- Target: **Python 3.14** (recommended)

## Start command
- Typical Render start command (verify based on your Render setup):
  - `gunicorn` OR `python backend/app.py`

Since the project uses `flask_socketio`, ensure websocket transport works in Render.
- If running directly:
  - `python backend/app.py`

## Environment Variables required (Backend)
From `backend/app.py` and related modules:

### Required for SmartAPI login
- `SMARTAPI_API_KEY`

### Email / SMTP (used by contact request and custom strategy)
- `SMTP_HOST`
- `SMTP_PORT` (default 587 if not set)
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM` (defaults to SMTP_USER if not set)
- `SMTP_USE_TLS` (default `true`)
- `CUSTOM_STRATEGY_EMAIL` (optional override; defaults to `777adityabhatt@gmail.com`)

### Algo execution via AWS SSM
- `EXEC_MODE` (default `ssm`)
- `SSM_INSTANCE_ID` *(preferred)* or `EC2_INSTANCE_ID` (comma-separated supported)
- `AWS_REGION` (default `ap-south-1`)
- `SSM_DOCUMENT_NAME` (default `AWS-RunShellScript`)
- `ALGO_REMOTE_DIR` (default `/home/ubuntu/TRADING-ALGO-INDICATOR`)

### AWS credentials
- Render environment must provide AWS credentials needed for `aws ssm send-command`:
  - `AWS_ACCESS_KEY_ID`
  - `AWS_SECRET_ACCESS_KEY`
  - `AWS_SESSION_TOKEN` *(if using temporary credentials; optional)*

## Database notes
- Backend uses SQLite via repository modules.
- Ensure Render persistent storage if you need data retention.

## Production testing checklist
- [ ] Start backend and confirm routes register
- [ ] Verify `/status` endpoint
- [ ] Verify `/api/contact-request` and `/api/custom-strategy`
- [ ] Verify payments endpoints
- [ ] Verify Socket.IO connection and `market_event` emissions
- [ ] If enabling SmartAPI streamer: test `/api/smartapi/login`
- [ ] If enabling algo control: test `/start-algo` and `/stop-algo`

