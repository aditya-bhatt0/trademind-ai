from __future__ import annotations

"""SmartAPI websocket streamer.

Goal:
- Replace mock market stream with real Angel One SmartAPI websocket feed.
- Preserve the existing Socket.IO `market_event` payload contract used by the frontend.
- Provide graceful fallback to mock if SmartAPI websocket/auth fails.

Important:
- This file is a scaffold. SmartAPI websocket endpoints, message formats, and
  required login/session calls vary by SmartAPI SDK version and account type.
- The payload emitted from this module must match the frontend contract:

  {
    type: "tick_batch" | "candle_batch",
    ticks: [{ symbol, tick: { t,last,bid,ask,volume } }],
    candles: [{ symbol, timeframe: "1m", append: { t,open,high,low,close,volume } }],
    ts: <epoch_ms>
  }

Backend `app.py` decides whether to start this streamer or fall back.
"""

import time
from typing import Any, Dict, Optional

SOCKET_MARKET_EVENT = "market_event"


def _canonical_from_token(token: str) -> str:
    """Map SmartAPI numeric instrument token -> canonical UI symbol.

    Token mapping is based on the values provided in the task.
    """

    mapping = {
        "99926000": "NIFTY",
        "99926009": "BANKNIFTY",
        "99919000": "SENSEX",
        "99926017": "INDIA_VIX",
    }
    return mapping.get(str(token), "UNKNOWN")


def normalize_tick(message: Any) -> Dict[str, Any]:
    """Normalize raw SmartAPI tick -> frontend tick contract."""

    def _safe_float(x: Any) -> float:
        try:
            return float(x)
        except Exception:
            return 0.0

    if not isinstance(message, dict):
        return {"symbol": "UNKNOWN", "ltp": 0.0, "volume": 0, "raw": str(message)}

    ltp = (
        message.get("last_traded_price")
        or message.get("ltp")
        or message.get("close")
        or 0
    )

    token = message.get("token") or message.get("instrumentToken")

    return {
        "symbol": _canonical_from_token(token) if token is not None else (message.get("symbol") or "UNKNOWN"),
        "ltp": _safe_float(ltp),
        "volume": int(message.get("volume") or message.get("trade_volume") or 0),
        "raw": message,
    }


def start_smartapi_socket(
    *,
    socketio,
    api_key: str,
    client_code: str,
    jwt_token: str,
    feed_token: str,
    stop_mock_fn: Optional[callable] = None,
):
    """Start SmartWebSocketV2 and emit normalized ticks via Socket.IO."""

    print("[smartapi] start_smartapi_socket invoked", flush=True)
    smartapi_healthy = False

    from SmartApi.smartWebSocketV2 import SmartWebSocketV2

    # IMPORTANT: SmartAPI websocket subscribe expects numeric instrument tokens.
    token_list = [
        {
            "exchangeType": 1,
            "tokens": [
                "99926000",  # NIFTY
                "99926009",  # BANKNIFTY
                "99919000",  # SENSEX
                "99926017",  # INDIA_VIX

                # Broad instruments (SmartAPI tokens must be valid for your account/exchange)
                # TODO: replace with your confirmed SmartAPI instrument tokens.
                # TODO: add validated SmartAPI instrument tokens for USDINR/GOLD/CRUDE_OIL once token IDs are sourced.
                # "<USDINR_TOKEN>",
                # "<GOLD_TOKEN>",
                # "<CRUDE_OIL_TOKEN>",
            ],
        }
    ]

    correlation_id = "trademind"
    mode = 1

    sws = SmartWebSocketV2(jwt_token, api_key, client_code, feed_token)

    def on_open(ws):
        print("[WS CONNECTED]", flush=True)
        try:
            print("[SUBSCRIBE TOKENS]", token_list, flush=True)
            sws.subscribe(correlation_id, mode, token_list)
            print("[SUBSCRIBE SENT]", flush=True)
        except Exception as e:
            print("[smartapi] subscribe error", e, flush=True)


    def on_connect(ws):
        print("[ws connected]", flush=True)

    def on_error(ws, error):
        print("[ws error]", error, flush=True)

    def on_close(ws):
        print("[ws close]", flush=True)

    def on_data(ws, message):
        nonlocal smartapi_healthy

        if not isinstance(message, dict):
            return

        if not smartapi_healthy:
            try:
                import backend.app as appmod  # type: ignore
            except ImportError:
                import app as appmod  # type: ignore
            appmod.SMARTAPI_CONNECTED = True
            smartapi_healthy = True
            print("[smartapi] websocket healthy — mock disabled", flush=True)

        normalized = normalize_tick(message)

        # TEMP raw tick trace
        print('[RAW TICK]', message, flush=True)

        payload = {

            "ticks": [
                {
                    "symbol": normalized["symbol"],
                    "tick": {
                        "t": int(time.time() * 1000),
                        "last": normalized["ltp"],
                        "bid": normalized["ltp"],
                        "ask": normalized["ltp"],
                        "volume": normalized["volume"],
                    },
                }
            ],
            "candles": [],
            "ts": int(time.time() * 1000),
        }

        # TEMP emit trace
        ltp = normalized.get("ltp")
        ts = payload.get("ts")
        print(
            "[EMIT TO FRONTEND]",
            {
                "exchangeType": token_list[0].get("exchangeType"),
                "token": (message.get("token") or message.get("instrumentToken")),
                "symbol": normalized.get("symbol"),
                "ltp": ltp,
                "timestamp": ts,
            },
            flush=True,
        )
        socketio.emit(SOCKET_MARKET_EVENT, payload)


    # bind callbacks
    sws.on_open = on_open
    sws.on_connect = on_connect
    sws.on_error = on_error
    sws.on_close = on_close
    sws.on_data = on_data

    print("[smartapi websocket connected]", flush=True)

    while True:
        try:
            sws.connect()
        except Exception as e:
            print("[smartapi] connect loop error", e, flush=True)
            time.sleep(3)

