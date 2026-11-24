
from __future__ import annotations

import os
import time
import threading
import traceback
from pathlib import Path

from flask import Flask, jsonify, request as flask_request
from flask_cors import CORS
from dotenv import load_dotenv
from flask_socketio import SocketIO

from payment_admin_utils import init_payment_schema

init_payment_schema()

# Payment repository
from payment_repository import (
    create_payment_request,
    list_pending_payments,
    approve_payment,
    reject_payment,
    save_user_if_missing,
)

# Custom strategy repository
from custom_strategy_repository import (
    create_custom_strategy_request,
    list_custom_strategy_requests,
)

# Contact request repository
from contact_request_repository import (
    create_contact_request,
    get_contact_request_by_id,
)

# Dedicated Showcase SSM integration
try:
    from ssm_service import (
        get_current_algo_status,
        start_showcase_service,
        stop_showcase_service,
    )
except ImportError:
    from backend.ssm_service import (
        get_current_algo_status,
        start_showcase_service,
        stop_showcase_service,
    )


# ---------------------------------------------------------
# ENVIRONMENT CONFIGURATION
# ---------------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent
ENV_PATH = BASE_DIR / ".env"

# Render environment variables must not be overwritten by .env.
load_dotenv(dotenv_path=ENV_PATH, override=False)

app = Flask(__name__)
CORS(app)


# ---------------------------------------------------------
# SOCKET.IO CONFIGURATION
# ---------------------------------------------------------

socketio = SocketIO(
    app,
    cors_allowed_origins="*",
    async_mode="threading",
    transports=["polling"],
    ping_timeout=30,
    ping_interval=10,
)


# ---------------------------------------------------------
# COMMON HELPERS
# ---------------------------------------------------------

def _get_json():
    try:
        return flask_request.get_json(silent=True) or {}
    except Exception:
        return {}


def _utc_iso(dt):
    try:
        return dt.astimezone(
            __import__("datetime").timezone.utc
        ).replace(microsecond=0).isoformat()
    except Exception:
        return str(dt)


# ---------------------------------------------------------
# HOME ROUTE
# ---------------------------------------------------------

@app.get("/")
def home():
    return jsonify({
        "status": "running",
        "message": "TradeMind AI Backend Live"
    })


# ---------------------------------------------------------
# SHOWCASE ALGORITHM STATUS
# ---------------------------------------------------------

@app.get("/status")
def status():
    try:
        return jsonify(get_current_algo_status())

    except Exception as e:
        return jsonify({
            "running": False,
            "starting": False,
            "message": "Showcase status error",
            "last_error": str(e),
            "target_env": "showcase",
        }), 500


# ---------------------------------------------------------
# SHOWCASE ALGORITHM START
# ---------------------------------------------------------

@app.post("/start-algo")
def start_algo():
    try:
        body = _get_json()

        requested_ids = (
            body.get("instanceIds")
            or body.get("instance_ids")
            or []
        )

        if isinstance(requested_ids, str):
            requested_ids = [
                item.strip()
                for item in requested_ids.split(",")
                if item.strip()
            ]

        if not isinstance(requested_ids, list):
            return jsonify({
                "ok": False,
                "error": "Invalid instance IDs",
            }), 400

        requested_ids = [
            str(item).strip()
            for item in requested_ids
            if str(item).strip()
        ]

        success, state, error = start_showcase_service(
            requested_instance_ids=requested_ids
        )

        if not success:
            return jsonify({
                "ok": False,
                "error": error or "Failed to start Showcase algorithm",
                "status": state,
            }), 500

        return jsonify({
            "ok": True,
            "status": state,
        })

    except Exception as e:
        return jsonify({
            "ok": False,
            "error": str(e),
            "status": get_current_algo_status(),
        }), 500


# ---------------------------------------------------------
# SHOWCASE ALGORITHM STOP
# ---------------------------------------------------------

@app.post("/stop-algo")
def stop_algo():
    try:
        body = _get_json()

        requested_ids = (
            body.get("instanceIds")
            or body.get("instance_ids")
            or []
        )

        if isinstance(requested_ids, str):
            requested_ids = [
                item.strip()
                for item in requested_ids.split(",")
                if item.strip()
            ]

        if not isinstance(requested_ids, list):
            return jsonify({
                "ok": False,
                "error": "Invalid instance IDs",
            }), 400

        requested_ids = [
            str(item).strip()
            for item in requested_ids
            if str(item).strip()
        ]

        success, state, error = stop_showcase_service(
            requested_instance_ids=requested_ids
        )

        if not success:
            return jsonify({
                "ok": False,
                "error": error or "Failed to stop Showcase algorithm",
                "status": state,
            }), 500

        return jsonify({
            "ok": True,
            "status": state,
        })

    except Exception as e:
        return jsonify({
            "ok": False,
            "error": str(e),
            "status": get_current_algo_status(),
        }), 500


# ---------------------------------------------------------
# EMAIL: CUSTOM STRATEGY REQUEST
# ---------------------------------------------------------

def _send_custom_strategy_email(*, submission_details: dict):
    import smtplib
    from email.mime.text import MIMEText
    from email.mime.multipart import MIMEMultipart

    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASS")
    smtp_from = os.getenv("SMTP_FROM") or smtp_user

    smtp_use_tls_raw = os.getenv(
        "SMTP_USE_TLS", "true"
    ).strip().lower()

    use_tls = smtp_use_tls_raw not in {
        "0", "false", "no", "off"
    }

    recipient = (
        os.getenv("CUSTOM_STRATEGY_EMAIL")
        or "777adityabhatt@gmail.com"
    )

    if not smtp_host or not smtp_user or not smtp_pass or not smtp_from:
        raise RuntimeError("SMTP env vars missing")

    subject = "New Custom Strategy Request"

    lines = [
        f"{key}: {value}"
        for key, value in submission_details.items()
    ]

    body_text = (
        "Custom strategy request submitted:\n\n"
        + "\n".join(lines)
    )

    msg = MIMEMultipart()
    msg["From"] = smtp_from
    msg["To"] = recipient
    msg["Subject"] = subject
    msg.attach(MIMEText(body_text, "plain", "utf-8"))

    if use_tls:
        with smtplib.SMTP(
            smtp_host, smtp_port, timeout=15
        ) as server:
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.sendmail(
                smtp_from,
                [recipient],
                msg.as_string()
            )
    else:
        with smtplib.SMTP(
            smtp_host, smtp_port, timeout=15
        ) as server:
            server.login(smtp_user, smtp_pass)
            server.sendmail(
                smtp_from,
                [recipient],
                msg.as_string()
            )


# ---------------------------------------------------------
# EMAIL: CONTACT REQUEST
# ---------------------------------------------------------

def _send_contact_request_email(*, submission_details: dict):
    import smtplib
    from email.mime.text import MIMEText
    from email.mime.multipart import MIMEMultipart

    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASS")
    smtp_from = os.getenv("SMTP_FROM") or smtp_user

    smtp_use_tls_raw = os.getenv(
        "SMTP_USE_TLS", "true"
    ).strip().lower()

    use_tls = smtp_use_tls_raw not in {
        "0", "false", "no", "off"
    }

    recipient = (
        os.getenv("CUSTOM_STRATEGY_EMAIL")
        or "777adityabhatt@gmail.com"
    )

    if not smtp_host or not smtp_user or not smtp_pass or not smtp_from:
        raise RuntimeError("SMTP env vars missing")

    subject = "New Connect Request"

    lines = [
        f"{key}: {value}"
        for key, value in submission_details.items()
    ]

    body_text = (
        "Connect request submitted:\n\n"
        + "\n".join(lines)
    )

    msg = MIMEMultipart()
    msg["From"] = smtp_from
    msg["To"] = recipient
    msg["Subject"] = subject
    msg.attach(MIMEText(body_text, "plain", "utf-8"))

    if use_tls:
        with smtplib.SMTP(
            smtp_host, smtp_port, timeout=15
        ) as server:
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.sendmail(
                smtp_from,
                [recipient],
                msg.as_string()
            )
    else:
        with smtplib.SMTP(
            smtp_host, smtp_port, timeout=15
        ) as server:
            server.login(smtp_user, smtp_pass)
            server.sendmail(
                smtp_from,
                [recipient],
                msg.as_string()
            )


# ---------------------------------------------------------
# CONTACT REQUEST API
# ---------------------------------------------------------

@app.post("/api/contact-request")
def contact_request_submit():
    print("[CONTACT_REQUEST] request received", flush=True)

    try:
        body = _get_json()

        email = str(body.get("email") or "").strip()
        phone_number = str(
            body.get("phone_number") or ""
        ).strip()

        if not email:
            return jsonify({
                "ok": False,
                "error": "email required"
            }), 400

        if not phone_number:
            return jsonify({
                "ok": False,
                "error": "phone_number required"
            }), 400

        req_id = create_contact_request(
            payload={
                "email": email,
                "phone_number": phone_number
            }
        )

        saved = get_contact_request_by_id(req_id) or {}

        submission_details = {
            "email": saved.get("email", email),
            "phone_number": saved.get(
                "phone_number", phone_number
            ),
            "submitted_at": saved.get("submitted_at"),
        }

        try:
            _send_contact_request_email(
                submission_details=submission_details
            )
        except Exception as email_err:
            print(
                "[contact-request] email failed:",
                str(email_err),
                flush=True
            )

        return jsonify({
            "ok": True,
            "request_id": req_id
        })

    except Exception as e:
        return jsonify({
            "ok": False,
            "error": str(e)
        }), 500


# ---------------------------------------------------------
# CUSTOM STRATEGY API
# ---------------------------------------------------------

@app.post("/api/custom-strategy")
def custom_strategy_submit():
    print("[CUSTOM_STRATEGY] request received", flush=True)

    try:
        body = _get_json()

        if not str(
            body.get("strategy_description") or ""
        ).strip():
            return jsonify({
                "ok": False,
                "error": "strategy_description required"
            }), 400

        submission_details = {
            "full_name": body.get("full_name"),
            "email": body.get("email"),
            "mobile_number": body.get("mobile_number"),
            "strategy_description": body.get(
                "strategy_description"
            ),
            "capital": body.get("capital"),
            "maximum_drawdown": body.get(
                "maximum_drawdown"
            ),
            "maximum_trades_per_day": body.get(
                "maximum_trades_per_day"
            ),
            "daily_loss_limit": body.get(
                "daily_loss_limit"
            ),
            "broker_name": body.get("broker_name"),
            "broker_api_key": body.get("broker_api_key"),
            "broker_login_pin": body.get("broker_login_pin"),
            "broker_secret_token": body.get(
                "broker_secret_token"
            ),
        }

        req_id = create_custom_strategy_request(
            payload=submission_details,
            status="submitted",
        )

        try:
            _send_custom_strategy_email(
                submission_details={
                    "id": req_id,
                    **submission_details
                }
            )
        except Exception as email_err:
            print(
                "[custom-strategy] email failed:",
                str(email_err),
                flush=True
            )

        return jsonify({
            "ok": True,
            "request_id": req_id
        })

    except Exception as e:
        return jsonify({
            "ok": False,
            "error": str(e)
        }), 500


@app.get("/api/custom-strategy/admin")
def custom_strategy_admin_list():
    try:
        requests = list_custom_strategy_requests()

        return jsonify({
            "ok": True,
            "requests": requests
        })

    except Exception as e:
        return jsonify({
            "ok": False,
            "error": str(e)
        }), 500


# ---------------------------------------------------------
# SMARTAPI LOGIN
# ---------------------------------------------------------

@app.post("/api/smartapi/login")
def smartapi_login():
    try:
        print("[SMARTAPI] request received", flush=True)

        payload = flask_request.get_json(silent=True) or {}

        client_code = payload.get("clientCode")
        password = payload.get("password")
        otp_from_client = payload.get("otp")

        api_key = os.getenv("SMARTAPI_API_KEY")

        if not client_code:
            return jsonify({
                "success": False,
                "message": "clientCode missing"
            }), 400

        if not password:
            return jsonify({
                "success": False,
                "message": "password missing"
            }), 400

        if not otp_from_client:
            return jsonify({
                "success": False,
                "message": "otp missing"
            }), 400

        if not api_key:
            return jsonify({
                "success": False,
                "message": "SMARTAPI_API_KEY missing"
            }), 500

        try:
            import pyotp
        except Exception as e:
            print(
                "[SMARTAPI] pyotp import failed:",
                str(e),
                flush=True
            )
            return jsonify({
                "success": False,
                "message": "pyotp import failed"
            }), 500

        try:
            from SmartApi import SmartConnect
        except Exception as e:
            print(
                "[SMARTAPI] SmartConnect import failed:",
                str(e),
                flush=True
            )
            return jsonify({
                "success": False,
                "message": "SmartConnect import failed"
            }), 500

        # Frontend supplies OTP. Do not generate it automatically.
        totp_value = otp_from_client

        smart = SmartConnect(api_key=api_key)

        print("[SMARTAPI] calling generateSession", flush=True)

        response = smart.generateSession(
            client_code,
            password,
            totp_value
        )

        raw_data = (
            response.get("data")
            if isinstance(response, dict)
            else None
        )

        jwtToken = None
        refreshToken = None

        if isinstance(raw_data, dict):
            jwtToken = raw_data.get("jwtToken")
            refreshToken = raw_data.get("refreshToken")

        if not jwtToken and isinstance(response, dict):
            jwtToken = response.get("jwtToken")

        if not refreshToken and isinstance(response, dict):
            refreshToken = response.get("refreshToken")

        feedToken = smart.getfeedToken()

        if isinstance(response, dict):
            if (
                response.get("status") is False
                or response.get("success") is False
                or response.get("ok") is False
            ):
                return jsonify({
                    "success": False,
                    "message": (
                        "SmartAPI generateSession returned failure"
                    )
                }), 500

        if not jwtToken or not refreshToken or not feedToken:
            return jsonify({
                "success": False,
                "message": "SmartAPI session tokens missing"
            }), 500

        # Start websocket streamer in background.
        try:
            from backend._smartapi_streamer import (
                start_smartapi_socket
            )
        except ImportError:
            from _smartapi_streamer import (
                start_smartapi_socket
            )

        global _smartapi_task_started

        if not _smartapi_task_started:
            _smartapi_task_started = True

            print(
                "[SMARTAPI] starting websocket streamer",
                flush=True
            )

            socketio.start_background_task(
                start_smartapi_socket,
                socketio=socketio,
                api_key=api_key,
                client_code=client_code,
                jwt_token=jwtToken,
                feed_token=feedToken,
            )
        else:
            print(
                "[SMARTAPI] websocket already started",
                flush=True
            )

        return jsonify({
            "success": True,
            "message": "Login successful"
        })

    except Exception as e:
        print(
            "[SMARTAPI] login exception:",
            str(e),
            flush=True
        )

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


# ---------------------------------------------------------
# PAYMENT REQUEST API
# ---------------------------------------------------------

@app.post("/api/payments/request")
def payments_request():
    try:
        user_id = (
            flask_request.form.get("user_id")
            or _get_json().get("user_id")
            or ""
        ).strip()

        if not user_id:
            return jsonify({
                "ok": False,
                "error": "user_id required"
            }), 400

        plan_name = (
            flask_request.form.get("plan_name")
            or _get_json().get("plan_name")
            or ""
        ).strip()

        amount_raw = (
            flask_request.form.get("amount")
            or _get_json().get("amount")
        )

        utr = (
            flask_request.form.get("utr")
            or _get_json().get("utr")
            or ""
        ).strip() or None

        if not plan_name:
            return jsonify({
                "ok": False,
                "error": "plan_name required"
            }), 400

        if amount_raw is None:
            return jsonify({
                "ok": False,
                "error": "amount required"
            }), 400

        try:
            amount = float(amount_raw)
        except Exception:
            return jsonify({
                "ok": False,
                "error": "amount must be a number"
            }), 400

        screenshot_file = flask_request.files.get("screenshot")
        screenshot_path = None

        if screenshot_file and screenshot_file.filename:
            from payment_admin_utils import save_screenshot_file

            safe_name = (
                f"{user_id}_{int(time.time())}_"
                f"{screenshot_file.filename}"
            )

            screenshot_path = save_screenshot_file(
                screenshot_file,
                safe_name
            )

        email = (
            flask_request.form.get("email")
            or _get_json().get("email")
            or ""
        ).strip() or None

        save_user_if_missing(
            user_id=user_id,
            email=email
        )

        pid = create_payment_request(
            user_id=user_id,
            plan_name=plan_name,
            amount=amount,
            utr=utr,
            screenshot_path=screenshot_path,
            status="pending",
        )

        return jsonify({
            "ok": True,
            "payment_request_id": pid
        })

    except Exception as e:
        return jsonify({
            "ok": False,
            "error": str(e)
        }), 500


@app.get("/api/payments/admin/pending")
def payments_admin_pending():
    try:
        pending = list_pending_payments()

        return jsonify({
            "ok": True,
            "pending": pending
        })

    except Exception as e:
        return jsonify({
            "ok": False,
            "error": str(e)
        }), 500


@app.post("/api/payments/admin/approve")
def payments_admin_approve():
    try:
        body = _get_json()
        pid = body.get("id")

        if pid is None:
            return jsonify({
                "ok": False,
                "error": "id required"
            }), 400

        approve_payment(int(pid))

        return jsonify({"ok": True})

    except Exception as e:
        return jsonify({
            "ok": False,
            "error": str(e)
        }), 500


@app.post("/api/payments/admin/reject")
def payments_admin_reject():
    try:
        body = _get_json()
        pid = body.get("id")

        if pid is None:
            return jsonify({
                "ok": False,
                "error": "id required"
            }), 400

        reject_payment(int(pid))

        return jsonify({"ok": True})

    except Exception as e:
        return jsonify({
            "ok": False,
            "error": str(e)
        }), 500


# ---------------------------------------------------------
# SOCKET.IO / MARKET STREAM
# ---------------------------------------------------------

_derived_lock = threading.Lock()
_streamer_started = False
_smartapi_task_started = False

SOCKET_MARKET_EVENT = "market_event"

SMARTAPI_CONNECTED = False
SMARTAPI_FIRST_TICK_SEEN = False


def _emit_mock_market_stream():
    # REAL-only mode: mock streamer disabled.
    return


@socketio.on("connect")
def on_connect():
    print(
        "[backend] socketio client connected",
        flush=True
    )

    global _streamer_started, _smartapi_task_started

    with _derived_lock:
        if not _streamer_started:
            _streamer_started = True

        if SMARTAPI_CONNECTED and not _smartapi_task_started:
            _smartapi_task_started = True

            print(
                "[backend] SmartAPI already connected; "
                "no extra task started",
                flush=True
            )


# ---------------------------------------------------------
# APPLICATION STARTUP
# ---------------------------------------------------------

if __name__ == "__main__":
    try:
        for rule in sorted(
            app.url_map.iter_rules(),
            key=lambda r: str(r)
        ):
            print("[ROUTES]", rule, flush=True)

    except Exception as e:
        print(
            "[ROUTES] failed:",
            str(e),
            flush=True
        )

    socketio.run(
        app,
        host="0.0.0.0",
        port=5000,
        debug=False,
        use_reloader=False,
        allow_unsafe_werkzeug=True,
    )
