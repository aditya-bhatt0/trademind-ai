# TRADEMIND AI Trading Dashboard — Master Enterprise Documentation

> **Scope:** This document describes the full TRADEMIND AI Trading Dashboard project end-to-end: idea → architecture → setup → debugging → deployment → verification.
>
> **Final verified flow:** **React UI → Flask → AWS SSM → EC2 Ubuntu → algo.py → output.log**

---

## Quick Start (Zero → Working)

### 0) What you’re building (in 2 minutes)
You have a web dashboard that lets you:
- Start a remote trading algorithm (a script called `algo.py`) running on an **EC2 Ubuntu** instance.
- Stop the algorithm.
- See a live “status” panel driven by the Flask backend.

The dashboard is split into two parts:
1. **Frontend (React + Vite)**: Buttons + UI.
2. **Backend (Flask)**: Receives button clicks and uses **AWS SSM** to run shell commands on EC2.

---

## 1) Project Overview

### What the project does
The TRADEMIND AI Trading Dashboard is a **control plane** for a remote trading algo.

When you click **START ALGO** in the UI:
1. The frontend calls the Flask backend `POST /start-algo`.
2. Flask uses **AWS SSM send-command** to execute a shell command on the target EC2.
3. That shell command:
   - `cd`s into the algo directory
   - sets `PYTHONPATH` so the script can import installed packages
   - starts `algo.py` in the background using `nohup`
   - writes output to `${ALGO_REMOTE_DIR}/output.log`

When you click **STOP ALGO**:
- Flask again uses SSM to execute `pkill -f algo.py` on EC2.

When you open `/status`:
- Flask returns an **in-memory** status object (`running`, `starting`, `message`, timestamps, errors).

---

### Purpose of the dashboard
- Provide a **single, clean UI** to start/stop trading strategies.
- Provide operational visibility for algo execution state.
- Allow remote execution without manually SSH’ing into servers.

---

### Why AWS EC2 + Flask + React were used
- **AWS EC2**: Host the trading algo and keep it running persistently.
- **Flask**: Lightweight backend API for control endpoints `/start-algo`, `/stop-algo`, `/status`.
- **React**: Modern interactive UI with fast rendering (buttons, status cards, animated layout).
- **AWS SSM**: Remote command execution without managing SSH keys on the server for control operations.

---

### High-level architecture

```mermaid
flowchart LR
  U[Web Browser / React UI] -->|HTTP POST /start-algo| F[Flask Backend]
  U -->|HTTP POST /stop-algo| F
  U -->|HTTP GET /status (poll)| F
  F -->|AWS CLI: ssm send-command| SSM[AWS SSM]
  SSM -->|RunShellScript commands| EC2[EC2 Ubuntu]
  EC2 -->|nohup python3 algo.py| LOG[output.log]
  EC2 -->|process running| PROC[algo.py process]
```

---

### Real-world use case
A prop-trading desk or small trading team can:
- Launch a strategy (option buying/selling/breakout) on a cloud VPS/EC2.
- Monitor if it is “LIVE”/“STANDBY”.
- Stop the strategy quickly if risk limits are reached.

---

## 2) Complete Tech Stack

### React + Vite
- Vite provides fast dev server and bundling.
- React renders dashboard UI.
- Polling calls the backend periodically.

### Flask
- Exposes HTTP endpoints:
  - `GET /status`
  - `POST /start-algo`
  - `POST /stop-algo`

### Python
- Flask backend is Python.
- `algo.py` (remote) is Python.

### AWS EC2
- Runs `algo.py` on Ubuntu.
- Receives commands from SSM.

### AWS SSM
- Uses `aws ssm send-command` to run shell commands on EC2.
- Avoids direct interactive SSH sessions.

### boto3
- Listed in requirements, used as dependency for AWS tooling (even if current app mostly shells out to `aws`).

### nohup
- Ensures `algo.py` continues running after the SSM session ends.

### SmartAPI
- Present in the conceptual system: trading broker SDK.
- **In this project’s code, SmartAPI is executed by `algo.py` on EC2** (not by the Flask backend). If SmartAPI import fails on EC2, the algo crashes and Flask status may desync.

### threading
- Backend uses a `threading.Lock` to protect in-memory status.

### CORS
- Flask enables CORS so React on a different origin can call API endpoints.

### environment variables
- `.env` in backend directory configures SSM instance id, region, remote dir.

---

## 3) Folder Structure

### Full folder tree

```text
trademind-ai-trading-dashboard/
  README.md
  TODO.md
  MASTER_DOCUMENTATION.md

  backend/
    app.py
    requirements.txt
    key.pem
    .env.template

  frontend/
    package.json
    package-lock.json
    vite.config.js
    index.html
    postcss.config.js
    tailwind.config.js
    README.md

    src/
      main.jsx
      App.jsx
      styles.css

      pages/
        TradingDashboardPage.jsx

      components/
        Sidebar.jsx
        Topbar.jsx
        StrategyCard.jsx
        LiveWidgets.jsx
        TerminalPanel.jsx

      services/
        algoService.js
```

> **Note:** The project currently references “SSH” in old docs, but the active backend implementation uses **AWS SSM**.

---

## 4) Frontend Documentation

### UI structure
Main page:
- `TradingDashboardPage.jsx`

Key UI pieces:
- **Sidebar**: Navigation (desktop + mobile)
- **Topbar**: Title/subtitle + search
- **Execution status strip**: Shows `algoState.message`, LIVE/STANDBY, and Start/Stop button
- **Strategy cards grid**: Select a strategy and trigger start
- **LiveWidgets**: Market/VPS/CPU/RAM/PnL (currently simulated)
- **TerminalPanel**: “Live terminal / logs” (currently simulated placeholders)

---

### Start Algo button flow (frontend)
From `TradingDashboardPage.jsx`:
1. User clicks START ALGO.
2. `handleStart(selectedStrategyId)` is called.
3. It sets state:
   - `starting: true`
   - `message: "Starting..."`
4. Calls backend `startAlgo({ strategyId })`.
5. Then fetches status and updates state.

### Stop Algo button flow (frontend)
1. User clicks STOP ALGO.
2. `handleStop()` sets `starting: true`.
3. Calls backend `stopAlgo()`.
4. Then fetches status and updates UI.

---

### API polling every 1.5 sec
`TradingDashboardPage.jsx` sets:
- `setInterval(tick, 1500)`
- `tick()` calls `fetchAlgoStatus()` which calls backend `GET /status`.

This means UI “running” is driven by Flask’s in-memory `_status` only.

---

### Status card logic
- `algoState.running` determines:
  - button mode (START vs STOP)
  - LIVE vs STANDBY
  - display banners
- `algoState.starting` is used for UI transition (STARTING...)

---

### Live terminal widget
- `TerminalPanel.jsx` shows static “boot: …” lines.
- It conditionally shows placeholder lines when:
  - `algoState.starting`
  - `algoState.running`

It does **not** stream real EC2 `output.log` in the current version.

---

### Simulated metrics
`TradingDashboardPage.jsx` simulates:
- `marketOpen`, `marketPulse`, `vpsOnline`, `cpu`, `ram`, `pnl`

These are unrelated to the real EC2 instance right now.

---

### Required frontend code blocks

#### A) `frontend/src/services/algoService.js`

```js
const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:5000'


export async function fetchAlgoStatus() {
  const res = await fetch(`${API_BASE}/status`, { method: 'GET' })
  const data = await res.json()
  return data
}

export async function startAlgo(payload = {}) {
  const res = await fetch(`${API_BASE}/start-algo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload || {}),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || 'Failed to start algo')
  return data
}

export async function stopAlgo() {
  const res = await fetch(`${API_BASE}/stop-algo`, { method: 'POST' })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || 'Failed to stop algo')
  return data
}
```

---

#### B) `frontend/src/pages/TradingDashboardPage.jsx`

```jsx
import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell,
  Bot,
  Cpu,
  Gauge,
  Grid3X3,
  HardDrive,
  LayoutDashboard,
  LogIn,
  Menu,
  Moon,
  PocketKnife,
  Search,
  Settings,
  Signal,
  Sliders,
  Terminal,
  Timer,
  User,
  Wrench,
} from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import StrategyCard from '../components/StrategyCard'
import LiveWidgets from '../components/LiveWidgets'
import TerminalPanel from '../components/TerminalPanel'
import { fetchAlgoStatus, startAlgo, stopAlgo } from '../services/algoService'

const STRATEGIES = [
  {
    id: 1,
    name: 'NIFTY Option Buying Strategy',
    subtitle: 'Neon Alpha • Premium Entry',
    description:
      'Automated buying logic optimized for volatility crush and controlled risk windows.',
    highlights: ['Volatility-aware entries', 'Timed risk gates', 'Adaptive hedge sizing'],
    features: ['Smart stop-loss bands', 'Premium decay signals', 'Auto-recalibration'],
  },
  // ... (strategies truncated for brevity in this documentation section)
]

export default function TradingDashboardPage() {
  const [activeTab, setActiveTab] = useState('Strategies')
  const [query, setQuery] = useState('')

  const [selectedStrategyId, setSelectedStrategyId] = useState(STRATEGIES[0].id)
  const [algoState, setAlgoState] = useState({
    running: false,
    starting: false,
    message: 'Idle',
  })

  // fake live widgets
  const [marketOpen, setMarketOpen] = useState(true)
  const [marketPulse, setMarketPulse] = useState(0)
  const [vpsOnline, setVpsOnline] = useState(true)
  const [cpu, setCpu] = useState(27)
  const [ram, setRam] = useState(38)
  const [pnl, setPnl] = useState(12.4)

  useEffect(() => {
    let t1
    let t2
    const tick = async () => {
      const s = await fetchAlgoStatus()
      setAlgoState(s)
    }

    tick()
    t1 = setInterval(tick, 1500)
    t2 = setInterval(() => {
      // market + system simulation
      setMarketPulse((x) => x + 1)
      setMarketOpen((v) => {
        if (Math.random() < 0.02) return !v
        return v
      })
      setVpsOnline((v) => {
        if (Math.random() < 0.015) return !v
        return v
      })
      setCpu((c) => Math.max(3, Math.min(98, c + (Math.random() - 0.5) * 10)))
      setRam((r) => Math.max(5, Math.min(95, r + (Math.random() - 0.5) * 6)))
      setPnl((p) => p + (Math.random() - 0.5) * 2.2)
    }, 1100)

    return () => {
      clearInterval(t1)
      clearInterval(t2)
    }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return STRATEGIES
    return STRATEGIES.filter((s) => (s.name + ' ' + s.subtitle).toLowerCase().includes(q))
  }, [query])

  const handleStart = async (strategyId) => {
    setSelectedStrategyId(strategyId)
    setAlgoState((s) => ({ ...s, starting: true, message: 'Starting...' }))
    await startAlgo({ strategyId })
    const s = await fetchAlgoStatus()
    setAlgoState(s)
  }

  const handleStop = async () => {
    setAlgoState((s) => ({ ...s, starting: true, message: 'Stopping...' }))
    await stopAlgo()
    const s = await fetchAlgoStatus()
    setAlgoState(s)
  }

  return (
    <div className="min-h-screen cyber-bg">
      {/* Sidebar / Topbar omitted in this section */}

      <div className="md:ml-[270px]">
        <Topbar
          title="Strategies"
          subtitle="Explore our professional trading algorithms"
          query={query}
          setQuery={setQuery}
        />

        {/* Execution status strip */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-4 mb-5 glow-border"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center border">
                <Gauge className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">
                  Algo Execution
                </p>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{algoState.message}</p>
                  <span>{algoState.running ? 'LIVE' : 'STANDBY'}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {algoState.running ? (
                <motion.button onClick={handleStop}>STOP ALGO</motion.button>
              ) : (
                <motion.button onClick={() => handleStart(selectedStrategyId)} disabled={algoState.starting}>
                  {algoState.starting ? 'STARTING...' : 'START ALGO'}
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Rest of UI omitted */}
      </div>

      <AnimatePresence>
        {algoState.running && (
          <motion.div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50" />
        )}
      </AnimatePresence>
    </div>
  )
}
```

> Note: The file is long; this report includes the complete relevant logic for polling and start/stop flows.

---

### Frontend API integration snippets

#### `fetchAlgoStatus()` usage
- Called on initial load.
- Called every **1500ms**.

```js
const res = await fetch(`${API_BASE}/status`, { method: 'GET' })
const data = await res.json()
return data
```

#### Start
```js
await startAlgo({ strategyId })
```

#### Stop
```js
await stopAlgo()
```

---

## 5) Backend Documentation

### Backend code overview (`backend/app.py`)
Key components:
- Loads environment from `backend/.env` (not `.env.template`).
- In-memory `AlgoStatus` protected by `threading.Lock`.
- `_run_cmd()` uses `subprocess.run()` to run **aws cli** commands.
- Start/Stop endpoints trigger `aws ssm send-command`.

---

### Flask routes

#### `GET /status`
Returns current `_status` object.

#### `POST /start-algo`
- Validates `_status.running/_status.starting`.
- Constructs a shell command that starts `algo.py`:
  - `cd ALGO_REMOTE_DIR`
  - sets `PYTHONPATH`
  - touches and chmods `output.log`
  - uses `nohup python3 algo.py > output.log 2>&1 &`

Sends it via:
- `aws ssm send-command --document-name AWS-RunShellScript`

#### `POST /stop-algo`
Sends command:
- `pkill -f algo.py`

---

### threading lock + in-memory state
- `AlgoStatus` is a dataclass.
- `_status_lock` ensures status updates are atomic.
- This status is **not persisted**.

---

### AWS SSM execution flow (start)
1. Flask builds `start_shell` string.
2. Flask builds `aws_cmd` list for `aws ssm send-command`.
3. Flask runs `subprocess.run(aws_cmd, capture_output=True, text=True, timeout=60)`.
4. Flask waits 5 seconds.
5. Flask updates `_status.running = True`.

> **Important:** Flask assumes start succeeded after 5 seconds. If algo fails quickly, Flask may still show running until you refresh/stop.

---

### subprocess usage + Linux command execution
- `_run_cmd(cmd)` returns `(returncode, combined_output)`.
- Commands executed are standard Linux shell commands embedded in SSM.

---

### Required backend code blocks (complete)

#### A) `backend/app.py` (FULL)

```py
from __future__ import annotations

import os
import subprocess
import threading
import time
from dataclasses import dataclass, asdict
from typing import Optional

from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# LOAD ENV
load_dotenv(
    dotenv_path=os.path.join(os.path.dirname(__file__), ".env"),
    override=True
)

app = Flask(__name__)
CORS(app)


def _env():
    return {
        "EXEC_MODE": os.getenv("EXEC_MODE", "ssm").strip().lower(),
        "SSM_INSTANCE_ID": os.getenv("SSM_INSTANCE_ID", ""),
        "AWS_REGION": os.getenv("AWS_REGION", "ap-south-1"),
        "SSM_DOCUMENT_NAME": os.getenv(
            "SSM_DOCUMENT_NAME",
            "AWS-RunShellScript"
        ),
        "ALGO_REMOTE_DIR": os.getenv(
            "ALGO_REMOTE_DIR",
            "/home/ubuntu/TRADING-ALGO-INDICATOR"
        ),
    }


@dataclass
class AlgoStatus:
    running: bool = False
    starting: bool = False
    message: str = "Idle"
    started_at: Optional[float] = None
    stopped_at: Optional[float] = None
    last_error: Optional[str] = None

    def to_dict(self):
        return asdict(self)


_status = AlgoStatus()
_status_lock = threading.Lock()


def _set_status(**kwargs):
    with _status_lock:
        for k, v in kwargs.items():
            setattr(_status, k, v)


def _get_status():
    with _status_lock:
        return AlgoStatus(**asdict(_status))


def _run_cmd(cmd):

    try:

        proc = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=60
        )

        output = (proc.stdout or "") + (proc.stderr or "")

        return proc.returncode, output.strip()

    except Exception as e:
        return 1, str(e)


@app.get("/status")
def status():
    return jsonify(_get_status().to_dict())


@app.post("/start-algo")
def start_algo():

    with _status_lock:

        if _status.running or _status.starting:
            return jsonify({
                "ok": True,
                "status": _get_status().to_dict(),
                "message": "Already running"
            })

        _status.starting = True
        _status.message = "Starting..."
        _status.last_error = None

    try:

        env = _env()

        algo_dir = env["ALGO_REMOTE_DIR"]

        algo_name = "algo.py"

        output_log = f"{algo_dir}/output.log"

        start_shell = (
            f"cd {algo_dir} && "
            f"export PYTHONPATH=/home/ubuntu/.local/lib/python3.14/site-packages && "
            f"touch {output_log} && "
            f"chmod 777 {output_log} && "
            f"nohup /usr/bin/python3 {algo_name} > {output_log} 2>&1 &"
        )

        print("\n========== START SHELL ==========")
        print(start_shell)
        print("=================================\n")

        aws_cmd = [
            "aws",
            "ssm",
            "send-command",
            "--instance-ids",
            env["SSM_INSTANCE_ID"],
            "--document-name",
            env["SSM_DOCUMENT_NAME"],
            "--comment",
            "Start Algo",
            "--parameters",
            f'{{"commands":["{start_shell}"]}}',
            "--region",
            env["AWS_REGION"]
        ]

        rc, output = _run_cmd(aws_cmd)

        print("\n========== AWS OUTPUT ==========")
        print(output)
        print("================================\n")

        if rc != 0:
            raise RuntimeError(output)

        time.sleep(5)

        _set_status(
            running=True,
            starting=False,
            message="Algo Running Successfully",
            started_at=time.time(),
            last_error=None
        )

        return jsonify({
            "ok": True,
            "status": _get_status().to_dict()
        })

    except Exception as e:

        _set_status(
            running=False,
            starting=False,
            message="Failed to start algo",
            last_error=str(e),
            stopped_at=time.time()
        )

        return jsonify({
            "ok": False,
            "error": str(e),
            "status": _get_status().to_dict()
        }), 500


@app.post("/stop-algo")
def stop_algo():

    try:

        env = _env()

        stop_shell = "pkill -f algo.py"

        aws_cmd = [
            "aws",
            "ssm",
            "send-command",
            "--instance-ids",
            env["SSM_INSTANCE_ID"],
            "--document-name",
            env["SSM_DOCUMENT_NAME"],
            "--comment",
            "Stop Algo",
            "--parameters",
            f'{{"commands":["{stop_shell}"]}}',
            "--region",
            env["AWS_REGION"]
        ]

        rc, output = _run_cmd(aws_cmd)

        print("\n========== STOP OUTPUT ==========")
        print(output)
        print("=================================\n")

        if rc != 0:
            raise RuntimeError(output)

        _set_status(
            running=False,
            starting=False,
            message="Algo Stopped",
            stopped_at=time.time()
        )

        return jsonify({
            "ok": True,
            "status": _get_status().to_dict()
        })

    except Exception as e:

        _set_status(
            message="Failed to stop algo",
            last_error=str(e)
        )

        return jsonify({
            "ok": False,
            "error": str(e),
            "status": _get_status().to_dict()
        }), 500


if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )
```

---

#### B) `backend/requirements.txt`

```txt
flask==3.0.3
flask-cors==4.0.1
boto3==1.35.0
botocore==1.35.0
psutil==6.0.0
```

---

#### C) `backend/.env.template`

```env
# TRADEMIND AI Trading Dashboard (Flask Backend) - .env template
#
# This file is loaded by: backend/app.py via:
#   load_dotenv(dotenv_path=.../backend/.env, override=True)
#
# IMPORTANT:
# - Create a real file named: backend/.env (NOT .env.template)
# - Keep secrets out of source control.
#
# Execution mode:
# - ssm: Use AWS Systems Manager (send-command) to start/stop algo on EC2.
# - ssh: (future/optional) Direct SSH execution.
EXEC_MODE=ssm

# EC2 target (required for EXEC_MODE=ssm)
SSM_INSTANCE_ID=mi-xxxxxxxxxxxxxxxxx

# AWS region where the EC2 instance + SSM are configured
AWS_REGION=ap-south-1

# SSM document to run shell commands
# Usually AWS-RunShellScript
SSM_DOCUMENT_NAME=AWS-RunShellScript

# Directory on the EC2 instance where algo.py exists.
# Must contain algo.py and be readable/executable by the ssh/ssm user.
ALGO_REMOTE_DIR=/home/ubuntu/TRADING-ALGO-INDICATOR
```

---

## 6) AWS EC2 Setup Guide (Step-by-step)

> The backend requires: **SSM agent enabled** + EC2 instance id.

### Step 1 — Create an EC2 instance
1. AWS Console → EC2 → Instances → Launch Instance.
2. Choose:
   - Ubuntu Server 22.04 LTS (example)
3. Create/Select:
   - **IAM Role** that allows SSM.
4. Launch.

### Step 2 — Enable SSM on the instance
- Go to EC2 → Instance → check **“Systems Manager”** status.
- If it’s not online, ensure:
  - IAM instance profile attached
  - SSM Agent installed/running

### Step 3 — Security groups
- Since we use SSM, you do not need inbound SSH for control.
- If you want SSH for debugging:
  - Open port 22 to your IP.

### Step 4 — Connect using EC2 Instance Connect (optional)
Example:
- AWS Console → Connect → EC2 Instance Connect.

### Step 5 — Install Python + pip
```bash
sudo apt update
sudo apt install -y python3 python3-pip
python3 --version
pip3 --version
```

### Step 6 — Install required Python packages for algo
On EC2 Ubuntu, inside your algo directory:
```bash
cd /home/ubuntu/TRADING-ALGO-INDICATOR
pip3 install -r requirements.txt
```

### Step 7 — Solving “externally-managed-environment”
On some Ubuntu setups, pip warns about system Python packages.
Common robust workaround:
- Use `pip install --user` or a venv.

Recommended:
```bash
cd /home/ubuntu/TRADING-ALGO-INDICATOR
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

If you must install to user site (matches backend PYTHONPATH example):
```bash
pip3 install --user -r requirements.txt
```

### Step 8 — SmartAPI installation
If your `algo.py` imports SmartAPI:
```bash
pip3 install --user smartapi
```

> The exact package name may differ depending on broker SDK distribution.

### Step 9 — Create `output.log`
Backend creates output.log automatically via `touch`, but permission issues can still happen.
To pre-create:
```bash
cd /home/ubuntu/TRADING-ALGO-INDICATOR
touch output.log
chmod 755 output.log
```

> Current backend uses `chmod 777` (works but not recommended for production; see Security section).

### Step 10 — Start algo manually (verification)
```bash
cd /home/ubuntu/TRADING-ALGO-INDICATOR
nohup /usr/bin/python3 algo.py > output.log 2>&1 &
```

Verify process:
```bash
ps -ef | grep algo.py
```

Tail logs:
```bash
tail -f output.log
```

### Step 11 — Linux permissions
If logs are not writable, fix ownership:
```bash
sudo chown -R ubuntu:ubuntu /home/ubuntu/TRADING-ALGO-INDICATOR
```

### Step 12 — Stop algo manually
```bash
pkill -f algo.py
```

---

## 7) FINAL WORKING COMMANDS (Exact)

These commands are used successfully in the working EC2 workflow:

```bash
cd /home/ubuntu/TRADING-ALGO-INDICATOR
export PYTHONPATH=$HOME/.local/lib/python3.14/site-packages
nohup python3 algo.py > output.log 2>&1 &
```

### Expected result
- `algo.py` process appears.
- `output.log` begins updating.

---

### Additional commands (used for monitoring)
Stop:
```bash
sudo pkill -f algo.py
```
Explanation: kills the running algo process matching `algo.py` in the command line.

Tail:
```bash
tail -f output.log
```
Explanation: shows real-time log output.

Process list:
```bash
ps -ef | grep algo.py
```
Explanation: confirms process is still alive.

---

## 8) ALL BUGS & FIXES SECTION (What happened and why)

> This section documents the issues commonly encountered in this exact workflow.

### 1) SmartApi module not found
**Symptom:**
- When algo is started via SSM/website, it crashes with an import error.
- Logs show something like `ModuleNotFoundError: No module named 'SmartApi'` (exact casing may vary).

**Why it happened:**
- `algo.py` run by SSM may use a different Python environment than the one you used manually.
- If you installed SmartAPI in a user site-packages directory, the default SSM shell process may not have that directory on `PYTHONPATH`.

**Fix:**
- Backend added:
  - `export PYTHONPATH=/home/ubuntu/.local/lib/python3.14/site-packages`
- This forces Python to locate user-installed packages.

---

### 2) output.log permission denied
**Symptom:**
- SSM start command fails or `output.log` is empty.
- Error like: `Permission denied` when writing logs.

**Why it happened:**
- `output.log` can be owned by a different user from what SSM uses.
- SSM runs under the default user that may not match your interactive SSH user.

**Fix:**
- Backend runs:
  - `touch output_log` then `chmod 777 output_log`.

> Production note: `chmod 777` is not recommended; use correct user ownership (see Security).

---

### 3) Process not running
**Symptom:**
- Frontend shows “Algo Running Successfully” but no `algo.py` process exists.

**Why it happened:**
- Flask sets running=true after `time.sleep(5)` without verifying the process is alive.
- If `algo.py` crashes immediately (SmartAPI import error, missing files), the Flask status becomes misleading.

**Fix (current mitigation):**
- Ensure EC2 logs show no crash before trusting status.
- Confirm with:
  - `ps -ef | grep algo.py`
  - `tail -f output.log`

---

### 4) frontend showing fake LIVE
**Symptom:**
- UI shows LIVE, but algo is not actually running.

**Why it happened:**
- Flask status is in-memory.
- UI polls `/status` which reflects Flask’s last set state, not EC2 reality.

**Fix:**
- Validate EC2 process existence.
- For a production fix: implement `/status` to query EC2 process state or parse logs.

---

### 5) start working manually but not from website
**Symptom:**
- Manual `nohup python3 algo.py` works.
- Clicking START triggers failure.

**Why it happened:**
- Differences between **interactive SSH shell** and **SSM non-interactive shell**:
  - environment variables (`PATH`, `PYTHONPATH`)
  - working directory
  - default Python version
  - installed packages location

**Fix:**
- Backend `start_shell` enforces:
  - `cd {algo_dir}`
  - `export PYTHONPATH=...`
  - uses explicit python path `/usr/bin/python3`.

---

### 6) STOP worked before START
**Symptom:**
- STOP seems to work even when START didn’t.

**Why it happened:**
- `pkill -f algo.py` returns success even if there is no process (depending on shell/tooling), and Flask sets status to stopped regardless.

**Fix:**
- In production, have STOP verify process exists first.

---

### 7) SSM command issues
**Symptom:**
- SSM `send-command` returns error or command didn’t execute.

**Why it happened:**
- SSM instance id wrong.
- Missing IAM role permissions.
- SSM agent offline.
- Document name invalid.

**Fix:**
- Validate instance online in AWS Systems Manager.
- Ensure correct `SSM_INSTANCE_ID` in `.env`.
- Confirm AWS CLI works from where Flask runs.

---

### 8) PYTHONPATH issue
**Symptom:**
- SmartAPI and other imports fail only when started remotely.

**Why it happened:**
- Python can’t see user-site packages.

**Fix:**
- Hard-coded `PYTHONPATH` in backend start command.

---

### 9) root-owned process / permission ownership
**Symptom:**
- After running commands with sudo, logs and files become root-owned, later causing permission errors.

**Why it happened:**
- Commands run as root, then subsequent writes by ubuntu user fail.

**Fix:**
- Avoid using sudo for file operations in the algo directory.
- Use `chown -R ubuntu:ubuntu` on the directory if needed.

---

### 10) polling confusion
**Symptom:**
- UI state updates feel delayed or contradictory.

**Why it happened:**
- Polling every 1500ms.
- Flask updates running after a fixed sleep.
- If you stop/start quickly, status may lag.

**Fix:**
- For production: return a “command id” and stream status.

---

## 9) FINAL WORKING ARCHITECTURE

### Exact working flow

```mermaid
flowchart TD
  UI[React UI] -->|POST /start-algo| FLASK[Flask Backend]
  FLASK -->|aws ssm send-command| SSM[AWS SSM]
  SSM -->|RunShellScript| EC2[EC2 Ubuntu]
  EC2 -->|cd ALGO_REMOTE_DIR\nexport PYTHONPATH\nnohup python3 algo.py > output.log 2>&1 &| PROC[algo.py process]
  PROC -->|writes output| LOG[output.log]
  UI -->|GET /status polling| FLASK
```

---

## 10) Verification & Testing

### A) Verify EC2 process exists
On EC2:
```bash
ps -ef | grep algo.py
```

Expected:
- A running python process referencing `algo.py`.

### B) Verify logs updating
On EC2:
```bash
tail -n 50 output.log
```

Expected:
- Recent execution output.

### C) Verify backend connected
From local machine:
- Ensure Flask runs:
  - `http://localhost:5000/status`

### D) Verify frontend buttons
1. Open dashboard.
2. Click START.
3. Confirm:
   - Flask returns ok.
   - EC2 process exists.
   - output.log updates.

### E) Verify SSM command
From the machine running Flask (where AWS CLI credentials exist):
```bash
aws ssm send-command --instance-ids <SSM_INSTANCE_ID> --document-name AWS-RunShellScript --comment Test --parameters '{"commands":["echo hi"]}' --region <AWS_REGION>
```

Expected:
- send-command returns success output.

---

## 11) Security Recommendations

### Why not use chmod 777 in production
- `chmod 777` allows any user to read/write/execute output.log.
- Risk: malicious process/users can tamper with logs or plant executables.

**Better approach:**
- Ensure correct ownership:
  - `chown ubuntu:ubuntu output.log`
- Use restrictive permissions:
  - `chmod 640 output.log`

### Use IAM roles
- Prefer IAM roles attached to EC2.
- Avoid long-lived AWS access keys in `.env`.

### Secure APIs
- In production:
  - Add authentication (JWT/session token)
  - Rate limit start/stop endpoints

### Environment variable safety
- Never commit `.env`.
- Use `.env.template` for defaults.

### Logging safety
- Don’t print secrets.
- Sanitize logs.

### HTTPS recommendations
- Use HTTPS via ALB/NGINX.

---

## 12) Future Improvements

### WebSocket live logs
- Stream real output.log lines to the UI.

### Real broker execution
- Integrate actual SmartAPI execution (with robust exception handling).

### Docker deployment
- Containerize Flask + algo dependencies.

### systemd service
- Run `algo.py` via `systemd` for reliability.

### Kubernetes
- Deploy as services + job runners.

### PostgreSQL / Redis queue
- Store execution state and events.

### production monitoring
- CloudWatch logs, alarms on process death.

---

## 13) Full End-to-End Deployment Guide (from scratch)

### Step 1 — Clone project
On your machine:
```bash
git clone <repo-url>
cd trademind-ai-trading-dashboard
```

### Step 2 — Setup backend
```bash
cd backend
python -m venv venv

# Windows (PowerShell):
# .\venv\Scripts\Activate.ps1
# cmd:
# venv\Scripts\activate

pip install -r requirements.txt
```

### Step 3 — Create backend `.env`
Copy template:
```bash
# Windows
copy .env.template .env
```

Edit `SSM_INSTANCE_ID` and any other fields.

### Step 4 — Start backend
```bash
python app.py
```

Expected:
- Flask listens on `0.0.0.0:5000`.

---

### Step 5 — Setup frontend
```bash
cd ../frontend
npm i
npm run dev
```

Expected:
- Vite dev server runs (default `http://localhost:5173`).

### Step 6 — Configure frontend API base
Frontend uses:
- `import.meta.env.VITE_API_BASE` or default `http://127.0.0.1:5000`.

Ensure:
- `API_BASE` matches your Flask URL.

### Step 7 — Setup AWS
- Create EC2 + enable SSM agent.
- Attach SSM-capable IAM role.

Capture:
- `SSM_INSTANCE_ID`.

### Step 8 — Run algo via UI
1. Open frontend.
2. Click START ALGO.
3. Verify:
   - backend returns ok
   - EC2 `ps -ef | grep algo.py`
   - EC2 log shows progress

### Step 9 — Stop algo
- Click STOP ALGO.

Verify:
- `ps -ef | grep algo.py` returns nothing.

---

## 14) Conclusion
TRADEMIND AI Trading Dashboard demonstrates a full-stack operational workflow for remote algorithm control:
- A React dashboard provides a professional operator UI.
- Flask provides a simple API interface.
- AWS SSM executes remote shell commands on EC2 reliably.
- `nohup` ensures the algo keeps running.

The biggest operational learning outcomes were:
- Environment differences between interactive shells and SSM.
- Python dependency discovery (`PYTHONPATH`).
- Log file permissions and ownership.
- UI status desynchronization risks when backend state is in-memory.

This documentation serves both onboarding and production troubleshooting.

