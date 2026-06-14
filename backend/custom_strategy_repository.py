from __future__ import annotations

import sqlite3
from datetime import datetime, timezone
from typing import Any, Optional

from payment_admin_utils import get_db_path


def _utc_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def init_custom_strategy_schema() -> None:
    conn = sqlite3.connect(get_db_path())
    try:
        cur = conn.cursor()
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS custom_strategy_requests (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                submitted_at TEXT NOT NULL,
                status TEXT NOT NULL,

                full_name TEXT,
                email TEXT,
                mobile_number TEXT,

                strategy_description TEXT NOT NULL,

                capital TEXT,
                maximum_drawdown TEXT,
                maximum_trades_per_day TEXT,
                daily_loss_limit TEXT,

                broker_name TEXT,
                broker_api_key TEXT,
                broker_login_pin TEXT,
                broker_secret_token TEXT
            )
            """
        )
        conn.commit()
    finally:
        conn.close()


def create_custom_strategy_request(
    *,
    payload: dict[str, Any],
    status: str = "submitted",
) -> int:
    init_custom_strategy_schema()

    conn = sqlite3.connect(get_db_path())
    try:
        cur = conn.cursor()
        submitted_at = _utc_iso()

        cur.execute(
            """
            INSERT INTO custom_strategy_requests (
                submitted_at,
                status,
                full_name,
                email,
                mobile_number,
                strategy_description,
                capital,
                maximum_drawdown,
                maximum_trades_per_day,
                daily_loss_limit,
                broker_name,
                broker_api_key,
                broker_login_pin,
                broker_secret_token
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                submitted_at,
                status,
                payload.get("full_name"),
                payload.get("email"),
                payload.get("mobile_number"),
                payload.get("strategy_description"),
                payload.get("capital"),
                payload.get("maximum_drawdown"),
                payload.get("maximum_trades_per_day"),
                payload.get("daily_loss_limit"),
                payload.get("broker_name"),
                payload.get("broker_api_key"),
                payload.get("broker_login_pin"),
                payload.get("broker_secret_token"),
            ),
        )
        conn.commit()
        return int(cur.lastrowid)
    finally:
        conn.close()


def list_custom_strategy_requests() -> list[dict[str, Any]]:
    init_custom_strategy_schema()

    conn = sqlite3.connect(get_db_path())
    conn.row_factory = sqlite3.Row
    try:
        cur = conn.cursor()
        cur.execute(
            """
            SELECT
                id,
                submitted_at,
                status,
                full_name,
                email,
                mobile_number,
                strategy_description,
                capital,
                maximum_drawdown,
                maximum_trades_per_day,
                daily_loss_limit,
                broker_name,
                broker_api_key,
                broker_login_pin,
                broker_secret_token
            FROM custom_strategy_requests
            ORDER BY submitted_at DESC, id DESC
            """
        )
        rows = cur.fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()

