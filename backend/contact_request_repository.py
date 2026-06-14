from __future__ import annotations

import sqlite3
from datetime import datetime, timezone
from typing import Any

from payment_admin_utils import get_db_path


def _utc_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def init_contact_request_schema() -> None:
    conn = sqlite3.connect(get_db_path())
    try:
        cur = conn.cursor()
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS contact_requests (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL,
                phone_number TEXT NOT NULL,
                submitted_at TEXT NOT NULL
            )
            """
        )
        conn.commit()
    finally:
        conn.close()


def create_contact_request(*, payload: dict[str, Any]) -> int:
    """Persist connect request. Stores fields exactly as received."""

    init_contact_request_schema()

    email = payload.get("email")
    phone_number = payload.get("phone_number")

    submitted_at = _utc_iso()

    conn = sqlite3.connect(get_db_path())
    try:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO contact_requests (email, phone_number, submitted_at)
            VALUES (?, ?, ?)
            """,
            (email, phone_number, submitted_at),
        )
        conn.commit()
        return int(cur.lastrowid)
    finally:
        conn.close()


def get_contact_request_by_id(request_id: int) -> dict[str, Any] | None:
    init_contact_request_schema()

    conn = sqlite3.connect(get_db_path())
    conn.row_factory = sqlite3.Row
    try:
        cur = conn.cursor()
        cur.execute(
            """
            SELECT id, email, phone_number, submitted_at
            FROM contact_requests
            WHERE id = ?
            """,
            (int(request_id),),
        )
        row = cur.fetchone()
        if not row:
            return None
        return dict(row)
    finally:
        conn.close()

