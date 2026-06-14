from __future__ import annotations

import sqlite3
from typing import Any, Optional
from datetime import datetime

from payment_admin_utils import (
    connect_db,
    compute_expiry_date,
    save_screenshot_file,
    utc_iso,
    get_db_path,
)


def create_payment_request(
    *,
    user_id: str,
    plan_name: str,
    amount: float,
    utr: Optional[str],
    screenshot_path: Optional[str],
    status: str = 'pending',
) -> int:
    conn = connect_db()
    try:
        cur = conn.cursor()
        created_at = utc_iso(datetime.utcnow())
        cur.execute(
            """
            INSERT INTO payment_requests (user_id, plan_name, amount, utr, screenshot_path, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (user_id, plan_name, float(amount), utr, screenshot_path, status, created_at),
        )
        conn.commit()
        return int(cur.lastrowid)
    finally:
        conn.close()


def list_pending_payments() -> list[dict[str, Any]]:
    conn = connect_db()
    try:
        cur = conn.cursor()
        cur.execute(
            """
            SELECT
              pr.id,
              pr.user_id,
              pr.plan_name,
              pr.amount,
              pr.utr,
              pr.screenshot_path,
              pr.status,
              pr.created_at,
              us.email
            FROM payment_requests pr
            LEFT JOIN users us ON us.user_id = pr.user_id
            WHERE pr.status = 'pending'
            ORDER BY pr.created_at DESC
            """
        )
        rows = cur.fetchall()
        out: list[dict[str, Any]] = []
        for r in rows:
            d = dict(r)
            screenshot_url = None
            if d.get('screenshot_path'):
                screenshot_url = d['screenshot_path']
            d['screenshot_url'] = screenshot_url
            out.append(d)
        return out
    finally:
        conn.close()


def approve_payment(payment_id: int) -> None:
    conn = connect_db()
    try:
        cur = conn.cursor()

        cur.execute("SELECT user_id, plan_name, amount FROM payment_requests WHERE id = ?", (payment_id,))
        row = cur.fetchone()
        if not row:
            raise ValueError('Payment request not found')

        user_id = row['user_id']
        plan_name = row['plan_name']
        amount = row['amount']

        approved_at, expiry_date = compute_expiry_date(days=30)

        # update payment request
        cur.execute(
            """UPDATE payment_requests SET status='approved', approved_at=?, expiry_date=? WHERE id=?""",
            (approved_at, expiry_date, payment_id),
        )

        # upsert subscription
        cur.execute(
            """
            INSERT INTO user_subscriptions (user_id, plan_name, amount, approved_at, expiry_date, status)
            VALUES (?, ?, ?, ?, ?, 'approved')
            ON CONFLICT(user_id) DO UPDATE SET
              plan_name=excluded.plan_name,
              amount=excluded.amount,
              approved_at=excluded.approved_at,
              expiry_date=excluded.expiry_date,
              status='approved'
            """,
            (user_id, plan_name, float(amount), approved_at, expiry_date),
        )

        conn.commit()
    finally:
        conn.close()


def reject_payment(payment_id: int) -> None:
    conn = connect_db()
    try:
        cur = conn.cursor()
        cur.execute("UPDATE payment_requests SET status='rejected' WHERE id=?", (payment_id,))
        conn.commit()
    finally:
        conn.close()


def save_user_if_missing(*, user_id: str, email: Optional[str]) -> None:
    # Optional: keep compatibility if we later want email.
    # For now, we store email into a users table if it exists.
    # This function is best-effort.
    conn = connect_db()
    try:
        cur = conn.cursor()
        cur.execute(
            """CREATE TABLE IF NOT EXISTS users (user_id TEXT PRIMARY KEY, email TEXT)"""
        )
        cur.execute(
            """INSERT INTO users (user_id, email) VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET email=excluded.email""",
            (user_id, email),
        )
        conn.commit()
    finally:
        conn.close()

