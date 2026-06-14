# Render deploy troubleshooting (backend)

## What to verify
1. **Render service “Build command”**
   - For Python, ensure it runs the install step for backend requirements.
   - If your build command is currently `pip install -r requirements.txt`, then you must set the Render **build directory** to `backend/` OR change the command to `pip install -r backend/requirements.txt`.

2. **Render build/source directory**
   - Confirm Render is using the repo root, and the install command points to `backend/requirements.txt`.

3. **Python start command**
   - Start command should point to the correct module:
     - `python backend/app.py`
     - or `gunicorn backend.app:app` (if configured)

4. **Verify `python-dotenv` is installed in the build/runtime**
   - During a build, logs should show installing requirements.
   - You should not see the original error after redeploy.

5. **Confirm `/status` returns JSON**
   - After deploy, confirm:
     - `GET https://trademind-ai-4jsx.onrender.com/status`
   - Expected: HTTP 200 with JSON body.

## Why this matters
Your backend imports `from dotenv import load_dotenv`, so **Render must install** `python-dotenv` from **the requirements file Render actually uses**.

If Render is only installing root-level requirements (or a different requirements file), the dependency won’t be present and the same `ModuleNotFoundError: No module named 'dotenv'` will persist.

