# TRADEMIND AI Trading Dashboard

Modern institutional-style AI trading UI + Flask backend to control a remote algo via SSH.

## Structure
- `frontend/` React + Tailwind + Framer Motion + Lucide
- `backend/` Flask + SSH start/stop + status

## Start Backend
1) `cd backend`
2) Create venv (recommended)
3) `pip install -r requirements.txt`
4) Set env vars:
   - `SERVER_IP`, `SSH_KEY_PATH` (see backend/.env.example)
5) `python app.py`

## Start Frontend
1) `cd frontend`
2) `npm i`
3) `npm run dev`

Frontend expects backend at `http://localhost:5000` by default.

