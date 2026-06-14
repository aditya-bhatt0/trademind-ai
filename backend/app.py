from __future__ import annotations

import os
import subprocess
import traceback
import threading
import time
from dataclasses import dataclass, asdict
from typing import Optional

from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from flask_socketio import SocketIO

from payment_admin_utils import init_payment_schema

init_payment_schema()

# Custom strategy schema init will happen via custom_strategy_repository


# Payment repository (isolated; does not touch websocket/market/algo execution)
from payment_repository import (
    create_payment_request,
    list_pending_payments,
    approve_payment,
    reject_payment,
    save_user_if_missing,
)

# Custom strategy repository (isolated; only touches SQLite + email)
from custom_strategy_repository import (
    create_custom_strategy_request,
    list_custom_strategy_requests,
)

# Connect/contact request repository (isolated; only touches SQLite + email)
from contact_request_repository import (
    create_contact_request,
    get_contact_request_by_id,
)











# LOAD ENV

from pathlib import Path
from dotenv import load_dotenv







BASE_DIR = Path(__file__).resolve().parent
ENV_PATH = BASE_DIR / ".env"

print("[TEMP] ENV PATH:", ENV_PATH, flush=True)
print("[TEMP] ENV EXISTS:", ENV_PATH.exists(), flush=True)

load_dotenv(dotenv_path=ENV_PATH, override=True)

print("[TEMP] SMARTAPI_API_KEY:", os.getenv("SMARTAPI_API_KEY"), flush=True)
print("[TEMP] EC2_INSTANCE_ID:", os.getenv("EC2_INSTANCE_ID"), flush=True)


app = Flask(__name__)
CORS(app)

# Socket.IO (temporary websocket plumbing; mock stream for now)
# Use eventlet to properly handle websocket transport.
socketio = SocketIO(
    app,
    cors_allowed_origins="*",
    async_mode="threading",
    transports=["polling"],
    ping_timeout=30,
    ping_interval=10,
)





def _env():
    return {
        "EXEC_MODE": os.getenv("EXEC_MODE", "ssm").strip().lower(),
        # Backward/forward compatible env names.
        # Can be a single id (e.g. i-123) or comma-separated list.
        "SSM_INSTANCE_ID": os.getenv("SSM_INSTANCE_ID", ""),
        "EC2_INSTANCE_ID": os.getenv("EC2_INSTANCE_ID", ""),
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


def _parse_instance_ids(raw_value: str) -> list[str]:
    # Accept comma-separated values; trim whitespace; drop empties.
    if not raw_value:
        return []
    return [v.strip() for v in raw_value.split(",") if v.strip()]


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

@app.get("/")
def home():
    return jsonify({
        "status": "running",
        "message": "TradeMind AI Backend Live"
    })


def _get_json():
    try:
        return __import__("json").loads(getattr(__import__("flask"), "request").data or "{}")
    except Exception:
        return {}


def _utc_iso(dt):
    try:
        return dt.astimezone(__import__("datetime").timezone.utc).replace(microsecond=0).isoformat()
    except Exception:
        return str(dt)


def _send_custom_strategy_email(*, submission_details: dict):
    """Best-effort email sender.

    Requirements:
    - Use SMTP config from env vars.
    - If email fails, caller must still succeed.
    """


    import smtplib
    from email.mime.text import MIMEText
    from email.mime.multipart import MIMEMultipart

    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASS")
    smtp_from = os.getenv("SMTP_FROM") or smtp_user
    smtp_use_tls_raw = os.getenv("SMTP_USE_TLS", "true").strip().lower()
    use_tls = smtp_use_tls_raw not in {"0", "false", "no", "off"}

    recipient = os.getenv("CUSTOM_STRATEGY_EMAIL") or "777adityabhatt@gmail.com"


    if not smtp_host or not smtp_user or not smtp_pass or not smtp_from:
        raise RuntimeError("SMTP env vars missing")

    subject = "New Custom Strategy Request"

    # Keep ALL submitted fields exactly as entered.
    lines = []
    for k, v in submission_details.items():
        lines.append(f"{k}: {v}")

    body_text = "Custom strategy request submitted:\n\n" + "\n".join(lines)

    msg = MIMEMultipart()
    msg["From"] = smtp_from
    msg["To"] = recipient
    msg["Subject"] = subject
    msg.attach(MIMEText(body_text, "plain", "utf-8"))

    if use_tls:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.sendmail(smtp_from, [recipient], msg.as_string())
    else:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            server.login(smtp_user, smtp_pass)
            server.sendmail(smtp_from, [recipient], msg.as_string())



def _send_contact_request_email(*, submission_details: dict):
    """Best-effort email sender for connect requests."""

    import smtplib
    from email.mime.text import MIMEText
    from email.mime.multipart import MIMEMultipart

    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASS")
    smtp_from = os.getenv("SMTP_FROM") or smtp_user
    smtp_use_tls_raw = os.getenv("SMTP_USE_TLS", "true").strip().lower()
    use_tls = smtp_use_tls_raw not in {"0", "false", "no", "off"}

    recipient = os.getenv("CUSTOM_STRATEGY_EMAIL") or "777adityabhatt@gmail.com"

    if not smtp_host or not smtp_user or not smtp_pass or not smtp_from:
        raise RuntimeError("SMTP env vars missing")

    subject = "New Connect Request"

    lines = []
    for k, v in submission_details.items():
        lines.append(f"{k}: {v}")

    body_text = "Connect request submitted:\n\n" + "\n".join(lines)

    msg = MIMEMultipart()
    msg["From"] = smtp_from
    msg["To"] = recipient
    msg["Subject"] = subject
    msg.attach(MIMEText(body_text, "plain", "utf-8"))

    if use_tls:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.sendmail(smtp_from, [recipient], msg.as_string())
    else:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            server.login(smtp_user, smtp_pass)
            server.sendmail(smtp_from, [recipient], msg.as_string())


@app.post("/api/contact-request")
def contact_request_submit():
    print("[CONTACT_REQUEST] request received", flush=True)
    try:
        body = _get_json()

        email = str(body.get("email") or "").strip()
        phone_number = str(body.get("phone_number") or "").strip()

        if not email:
            return jsonify({"ok": False, "error": "email required"}), 400
        if not phone_number:
            return jsonify({"ok": False, "error": "phone_number required"}), 400

        req_id = create_contact_request(payload={"email": email, "phone_number": phone_number})
        saved = get_contact_request_by_id(req_id) or {}

        submission_details = {
            "email": saved.get("email", email),
            "phone_number": saved.get("phone_number", phone_number),
            "submitted_at": saved.get("submitted_at"),
        }

        try:
            _send_contact_request_email(submission_details=submission_details)
        except Exception as email_err:
            print("[contact-request] email failed:", str(email_err), flush=True)

        return jsonify({"ok": True, "request_id": req_id})

    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@app.post("/api/custom-strategy")
def custom_strategy_submit():
    print("[CUSTOM_STRATEGY] request received", flush=True)
    try:
        body = _get_json()



        # required
        if not str(body.get("strategy_description") or "").strip():
            return jsonify({"ok": False, "error": "strategy_description required"}), 400

        submission_details = {
            "full_name": body.get("full_name"),
            "email": body.get("email"),
            "mobile_number": body.get("mobile_number"),
            "strategy_description": body.get("strategy_description"),
            "capital": body.get("capital"),
            "maximum_drawdown": body.get("maximum_drawdown"),
            "maximum_trades_per_day": body.get("maximum_trades_per_day"),
            "daily_loss_limit": body.get("daily_loss_limit"),
            "broker_name": body.get("broker_name"),
            "broker_api_key": body.get("broker_api_key"),
            "broker_login_pin": body.get("broker_login_pin"),
            "broker_secret_token": body.get("broker_secret_token"),
        }

        # Store ALL fields exactly as entered.
        # Also store the same payload used for email.
        req_id = create_custom_strategy_request(
            payload=submission_details,
            status="submitted",
        )

        # Email notification (best effort)
        try:
            _send_custom_strategy_email(submission_details={"id": req_id, **submission_details})
        except Exception as email_err:
            print("[custom-strategy] email failed:", str(email_err), flush=True)

        return jsonify({"ok": True, "request_id": req_id})

    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@app.get("/api/custom-strategy/admin")
def custom_strategy_admin_list():
    try:
        requests = list_custom_strategy_requests()
        return jsonify({"ok": True, "requests": requests})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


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

        # TEMP diagnostics for config issues.
        print("[TEMP] Loaded env: EC2_INSTANCE_ID=", repr(env.get("EC2_INSTANCE_ID")), flush=True)
        print("[TEMP] Loaded env: SSM_INSTANCE_ID=", repr(env.get("SSM_INSTANCE_ID")), flush=True)
        print("[TEMP] Loaded env: AWS_REGION=", repr(env.get("AWS_REGION")), flush=True)

        # Normalize instance ids: support both EC2_INSTANCE_ID and SSM_INSTANCE_ID.
        instance_ids = (
            _parse_instance_ids(env.get("EC2_INSTANCE_ID", ""))
            or _parse_instance_ids(env.get("SSM_INSTANCE_ID", ""))
        )

        print("[TEMP] Parsed instance_ids=", instance_ids, flush=True)

        if not instance_ids:
            return jsonify({
                "success": False,
                "error": "No EC2 instance configured",
                "instance_ids": [],
            }), 400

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
            *instance_ids,
            "--document-name",
            env["SSM_DOCUMENT_NAME"],
            "--comment",
            "Start Algo",
            "--parameters",
            f'{{"commands":["{start_shell}"]}}',
            "--region",
            env["AWS_REGION"],
        ]

        # TEMP diagnostics right before SendCommand
        print("[TEMP] aws instance_ids=", instance_ids, flush=True)
        print("[TEMP] aws region=", env["AWS_REGION"], flush=True)
        print("[TEMP] aws command=", aws_cmd, flush=True)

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


@app.post("/api/smartapi/login")
def smartapi_login():
    import traceback as _traceback
    from flask import request as flask_request

    print("[SMARTAPI] ROUTE HIT", flush=True)

    try:
        # Required detailed logging
        print("[SMARTAPI] request received", flush=True)


        payload = __import__("json").loads(flask_request.data or "{}")
        print("[SMARTAPI] payload:", payload, flush=True)

        client_code = payload.get("clientCode")
        password = payload.get("password")
        otp_from_client = payload.get("otp")

        print("[SMARTAPI] client code:", client_code, flush=True)

        # Verify env: SMARTAPI_API_KEY loaded from .env
        api_key = os.getenv("SMARTAPI_API_KEY")
        print("[SMARTAPI] SMARTAPI_API_KEY loaded:", bool(api_key), flush=True)

        # Verify pyotp import works
        try:
            import pyotp  # noqa: F401
            print("[SMARTAPI] pyotp import OK", flush=True)
        except Exception as e:
            tb = _traceback.format_exc()
            print("[SMARTAPI] pyotp import FAILED", flush=True)
            print(tb, flush=True)
            return jsonify({"success": False, "message": str(e)}), 500

        # Verify SmartConnect import works
        try:
            from SmartApi import SmartConnect  # noqa: F401
            print("[SMARTAPI] SmartConnect import OK", flush=True)
        except Exception as e:
            tb = _traceback.format_exc()
            print("[SMARTAPI] SmartConnect import FAILED", flush=True)
            print(tb, flush=True)
            return jsonify({"success": False, "message": str(e)}), 500

        # Basic existence checks
        if not client_code:
            return jsonify({"success": False, "message": "clientCode missing"}), 400
        if not password:
            return jsonify({"success": False, "message": "password missing"}), 400
        if not api_key:
            return jsonify({"success": False, "message": "SMARTAPI_API_KEY missing"}), 500

        # Manual OTP mode (frontend supplies otp)
        # NOTE: Intentionally do NOT generate TOTP automatically.
        try:
            if not otp_from_client:
                return jsonify({"success": False, "message": "otp missing"}), 400
            totp_value = otp_from_client
            print("[SMARTAPI] Using otp from client (manual mode)", flush=True)
        except Exception as e:
            tb = _traceback.format_exc()
            print("[SMARTAPI] OTP handling FAILED", flush=True)
            print(tb, flush=True)
            return jsonify({"success": False, "message": str(e)}), 500


        # Login flow wrapped
        from SmartApi import SmartConnect
        smart = SmartConnect(api_key=api_key)

        print("[SMARTAPI] calling generateSession", flush=True)
        response = smart.generateSession(client_code, password, totp_value)
        print("[SMARTAPI] SmartAPI login response:", response, flush=True)

        # SmartAPI SDK response shape may vary by version.
        raw_data = None
        if isinstance(response, dict):
            raw_data = response.get("data")

        jwtToken = None
        refreshToken = None
        feedToken = None

        if isinstance(raw_data, dict):
            jwtToken = raw_data.get("jwtToken")
            refreshToken = raw_data.get("refreshToken")

        if not jwtToken and isinstance(response, dict):
            jwtToken = response.get("jwtToken")
        if not refreshToken and isinstance(response, dict):
            refreshToken = response.get("refreshToken")

        # Feed token usually comes from SmartAPI instance method.
        feedToken = smart.getfeedToken()
        print("[SMARTAPI] session tokens:", jwtToken, refreshToken, feedToken, flush=True)

        if isinstance(response, dict):
            status = response.get("status")
            success = response.get("success")
            ok_flag = response.get("ok")
            if (status is False) or (success is False) or (ok_flag is False):
                return jsonify({"success": False, "message": "SmartAPI generateSession returned status=False", "response": response}), 500

        if not jwtToken or not refreshToken or not feedToken:
            return jsonify({"success": False, "message": "SmartAPI session tokens missing", "generateSession_response": response}), 500

        # Start websocket streamer in background thread (preserve behavior)
        try:
            from backend._smartapi_streamer import start_smartapi_socket
        except ImportError:
            from _smartapi_streamer import start_smartapi_socket

        global _smartapi_task_started
        if not _smartapi_task_started:
            _smartapi_task_started = True
            print("[SMARTAPI] starting websocket streamer", flush=True)
            socketio.start_background_task(
                start_smartapi_socket,
                socketio=socketio,
                api_key=api_key,
                client_code=client_code,
                jwt_token=jwtToken,
                feed_token=feedToken,
            )
        else:
            print("[SMARTAPI] websocket already started", flush=True)

        return jsonify({"success": True, "message": "Login successful"})

    except Exception as e:
        tb = _traceback.format_exc()
        print("[SMARTAPI] full exception traceback", flush=True)
        print(tb, flush=True)
        return jsonify({"success": False, "message": str(e)}), 500



@app.post("/api/payments/request")
def payments_request():
    """Create a pending UPI payment request.

    Expects multipart/form-data:
    - plan_name (text)
    - amount (number)
    - utr (text) [required by the UI but keep optional at API level]
    - screenshot (file, optional)

    Also expects user_id (text) in JSON body or form field.
    If user_id is not provided, returns 400.
    """

    try:
        # user_id
        user_id = (flask_request.form.get('user_id') or _get_json().get('user_id') or '').strip()
        if not user_id:
            return jsonify({"ok": False, "error": "user_id required"}), 400

        plan_name = (flask_request.form.get('plan_name') or _get_json().get('plan_name') or '').strip()
        amount_raw = flask_request.form.get('amount') or _get_json().get('amount')
        utr = (flask_request.form.get('utr') or _get_json().get('utr') or '').strip() or None

        if not plan_name:
            return jsonify({"ok": False, "error": "plan_name required"}), 400
        if amount_raw is None:
            return jsonify({"ok": False, "error": "amount required"}), 400

        try:
            amount = float(amount_raw)
        except Exception:
            return jsonify({"ok": False, "error": "amount must be a number"}), 400

        # optional screenshot
        screenshot_file = flask_request.files.get('screenshot')
        screenshot_path = None
        if screenshot_file and screenshot_file.filename:
            from payment_admin_utils import save_screenshot_file

            safe_name = f"{user_id}_{int(time.time())}_{screenshot_file.filename}"
            screenshot_path = save_screenshot_file(screenshot_file, safe_name)

        # best-effort to store email if provided
        email = (flask_request.form.get('email') or _get_json().get('email') or '').strip() or None
        save_user_if_missing(user_id=user_id, email=email)

        # Create pending request
        pid = create_payment_request(
            user_id=user_id,
            plan_name=plan_name,
            amount=amount,
            utr=utr,
            screenshot_path=screenshot_path,
            status='pending',
        )

        return jsonify({"ok": True, "payment_request_id": pid})

    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@app.get("/api/payments/admin/pending")
def payments_admin_pending():
    try:
        pending = list_pending_payments()
        return jsonify({"ok": True, "pending": pending})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@app.post("/api/payments/admin/approve")
def payments_admin_approve():
    try:
        body = _get_json()
        pid = body.get('id')
        if pid is None:
            return jsonify({"ok": False, "error": "id required"}), 400
        pid = int(pid)
        approve_payment(pid)
        return jsonify({"ok": True})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@app.post("/api/payments/admin/reject")
def payments_admin_reject():
    try:
        body = _get_json()
        pid = body.get('id')
        if pid is None:
            return jsonify({"ok": False, "error": "id required"}), 400
        pid = int(pid)
        reject_payment(pid)
        return jsonify({"ok": True})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@app.post("/stop-algo")
def stop_algo():

    try:

        env = _env()

        # Accept instance id(s) from request body (preferred) and fall back to env.
        body = __import__("json").loads(__import__("flask").request.data or "{}")
        requested_instance_ids = body.get("instanceIds") or body.get("instance_ids") or []

        # Normalize to list[str]
        if isinstance(requested_instance_ids, str):
            requested_instance_ids = _parse_instance_ids(requested_instance_ids)
        elif isinstance(requested_instance_ids, list):
            requested_instance_ids = [str(x).strip() for x in requested_instance_ids if str(x).strip()]
        else:
            requested_instance_ids = []

        instance_ids = requested_instance_ids or (
            _parse_instance_ids(env.get("EC2_INSTANCE_ID", ""))
            or _parse_instance_ids(env.get("SSM_INSTANCE_ID", ""))
        )

        # TEMP logs for config issues (instance id used by SSM)
        print("[TEMP][STOP ENV] SSM_INSTANCE_ID=", repr(os.getenv("SSM_INSTANCE_ID")), flush=True)
        print("[TEMP][STOP ENV] EC2_INSTANCE_ID=", repr(os.getenv("EC2_INSTANCE_ID")), flush=True)
        print("[TEMP][STOP ENV] Loaded env SSM_INSTANCE_ID=", repr(env.get("SSM_INSTANCE_ID")), flush=True)
        print("[TEMP][STOP ENV] Loaded env EC2_INSTANCE_ID=", repr(env.get("EC2_INSTANCE_ID")), flush=True)
        print("[TEMP][STOP] instance_ids resolved=", instance_ids, flush=True)

        if not instance_ids:
            return jsonify({
                "ok": False,
                "error": "No instance ids configured for stop-algo",
                "instance_ids": [],
            }), 400

        stop_shell = "pkill -f algo.py"



        aws_cmd = [
            "aws",
            "ssm",
            "send-command",
            "--instance-ids",
            *instance_ids,
            "--document-name",
            env["SSM_DOCUMENT_NAME"],
            "--comment",
            "Stop Algo",
            "--parameters",
            f'{{"commands":["{stop_shell}"]}}',
            "--region",
            env["AWS_REGION"]
        ]

        # TEMP proof of the exact instance ids used by the AWS command
        print("[TEMP][AWS CMD] ", aws_cmd, flush=True)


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


_derived_lock = threading.Lock()
_streamer_started = False

# socket emit event name used by frontend
SOCKET_MARKET_EVENT = "market_event"


# SmartAPI health flags updated by backend/_smartapi_streamer.py
SMARTAPI_CONNECTED = False
SMARTAPI_FIRST_TICK_SEEN = False

# background task handle so we can avoid multiple SmartAPI streamers
_smartapi_task_started = False




def _emit_mock_market_stream():
    # REAL-only mode: mock streamer disabled.
    return

    # Fallback mock streamer (used if SmartAPI websocket fails).
    symbols = [
        "NIFTY",
        "BANKNIFTY",
        "INDIA_VIX",
        "USDINR",
        "GOLD",
        "CRUDE_OIL",
    ]



    # seed prices
    prices = {s: 1.0 for s in symbols}

    # rough base prices
    bases = {
        "NIFTY": 24500,
        "BANKNIFTY": 52000,
        "SENSEX": 73500,
        "BTC": 64500,
        "ETH": 3450,
        "GOLD": 62000,
        "CRUDE_OIL": 78,
        "USDINR": 83.1,
        "INDIA_VIX": 12.8,
    }

    for s in symbols:
        prices[s] = bases.get(s, 100) * (0.95 + (hash(s) % 37) / 200)

    while True:
        global SMARTAPI_CONNECTED
        if SMARTAPI_CONNECTED:
            return
        now = int(time.time() * 1000)
        ticks = []
        candles = []

        for s in symbols:
            last = prices[s]
            # deterministic-ish drift
            delta = ((hash((s, now // 900))) % 1000) / 1000.0 - 0.5
            vol = bases.get(s, 100) * 0.00015
            nxt = max(0.0001, last + delta * vol)
            prices[s] = nxt

            bid = nxt * (1 - 0.0008)
            ask = nxt * (1 + 0.0008)
            volume = int(500 + abs(delta) * 4000)

            ticks.append({
                "symbol": s,
                "tick": {
                    "t": now,
                    "last": nxt,
                    "bid": bid,
                    "ask": ask,
                    "volume": volume,
                },
            })

            # occasionally append a candle point
            if (now // 900) % 5 == 0:
                o = last * (1 - delta * 0.001)
                c = nxt
                high = max(o, c) * (1 + abs(delta) * 0.002)
                low = min(o, c) * (1 - abs(delta) * 0.002)
                candles.append({
                    "symbol": s,
                    "timeframe": "1m",
                    "append": {
                        "t": now,
                        "open": o,
                        "high": high,
                        "low": low,
                        "close": c,
                        "volume": volume,
                    },
                })

        payload = {
            "type": "tick_batch",
            "ticks": ticks,
            "candles": candles,
            "ts": now,
        }

        # TEMP backend emit trace
        print('[EMIT MARKET EVENT]', flush=True)
        print(payload, flush=True)

        socketio.emit("market_event", payload)




        time.sleep(0.9)



@socketio.on("connect")
def on_connect():
    print('[backend] socketio client connected', flush=True)

    global _streamer_started, _smartapi_task_started
    with _derived_lock:
        if not _streamer_started:
            _streamer_started = True

            # REAL-only mode: do NOT start mock stream.
            # (intentionally disabled)

        # If SmartAPI login already happened, ensure streamer task exists.
        if SMARTAPI_CONNECTED and (not _smartapi_task_started):
            # Note: actual task startup happens on /api/smartapi/login.
            # This branch is only a safety net.
            _smartapi_task_started = True
            print('[backend] smartapi already connected (safety), no extra task started', flush=True)





_streamer_started = False


if __name__ == "__main__":
    # NOTE: use socketio.run so websocket works
    # Print registered routes to verify runtime route registration.
    try:
        for rule in sorted(app.url_map.iter_rules(), key=lambda r: str(r)):
            print("[ROUTES]", rule, flush=True)
    except Exception as e:
        print("[ROUTES] failed:", str(e), flush=True)

    socketio.run(
        app,
        host="0.0.0.0",
        port=5000,
        debug=False,
        use_reloader=False,
        allow_unsafe_werkzeug=True,
    )


