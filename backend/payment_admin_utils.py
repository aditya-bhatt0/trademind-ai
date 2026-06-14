"""Utility functions for manual UPI payment admin workflow.

Isolated helpers keep backend/app.py changes minimal and reduce accidental
interference with existing algo/websocket logic.

This module is intentionally lightweight and uses SQLite only.
"""

from __future__ import annotations

import os
import sqlite3
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Optional


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def get_db_path() -> str:
    # Put DB alongside backend code for local deployments.
    base_dir = Path(__file__).resolve().parent
    data_dir = base_dir / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    return str(data_dir / "trademind_ai.sqlite")


def get_upload_dir() -> str:
    base_dir = Path(__file__).resolve().parent
    upload_dir = base_dir / "uploads" / "payment_screenshots"
    upload_dir.mkdir(parents=True, exist_ok=True)
    return str(upload_dir)


def connect_db() -> sqlite3.Connection:
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn


def init_payment_schema() -> None:
    conn = connect_db()
    try:
        cur = conn.cursor()

        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS payment_requests (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                plan_name TEXT NOT NULL,
                amount REAL NOT NULL,
                utr TEXT,
                screenshot_path TEXT,
                status TEXT NOT NULL,
                created_at TEXT NOT NULL,
                approved_at TEXT,
                expiry_date TEXT
            )
            """
        )

        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS user_subscriptions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL UNIQUE,
                plan_name TEXT NOT NULL,
                amount REAL NOT NULL,
                approved_at TEXT NOT NULL,
                expiry_date TEXT NOT NULL,
                status TEXT NOT NULL
            )
            """
        )

        conn.commit()
    finally:
        conn.close()


def utc_iso(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).replace(microsecond=0).isoformat()


def compute_expiry_date(days: int = 30) -> tuple[str, str]:
    approved_at = _utc_now()
    expiry = approved_at + timedelta(days=days)
    return utc_iso(approved_at), utc_iso(expiry)


def save_screenshot_file(file_storage, filename_sanitized: str) -> str:
    upload_dir = Path(get_upload_dir())
    target = upload_dir / filename_sanitized

    # file_storage is a Werkzeug FileStorage
    file_storage.save(str(target))

    # return relative path for DB storage
    return str(target)

