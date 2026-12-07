"""Comprehensive tests for Plan A (Hybrid Password Reset: Self-Service Email + Admin Reset Link).

Run:
    python3 -m unittest tests/test_password_reset.py -v
"""

from __future__ import annotations

import os
import sys
import time
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch
from urllib.parse import parse_qs, urlsplit

# Isolated test SQLite database — NEVER touch production or data/exam_bank.db
TEST_DB_PATH = "/tmp/nl-pwd-reset-test.db"
if os.path.exists(TEST_DB_PATH):
    os.remove(TEST_DB_PATH)

os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB_PATH}"
os.environ["SECRET_KEY"] = "test-secret-key-for-password-reset-suite-32chars"
os.environ.pop("VERCEL", None)
os.environ.pop("ENV", None)

ROOT_DIR = str(Path(__file__).resolve().parent.parent)
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from fastapi.testclient import TestClient  # noqa: E402

import auth  # noqa: E402
import email_service  # noqa: E402
import main  # noqa: E402
import models  # noqa: E402
import totp_service  # noqa: E402
from database import SessionLocal  # noqa: E402


STRONG_PW_1 = "Dent@lReset2026!"
STRONG_PW_2 = "N3wStr0ng!Pass99"
STRONG_PW_3 = "AdminL1nk!Pass88"


def _extract_token(reset_url: str) -> str:
    parsed = urlsplit(reset_url)
    return parse_qs(parsed.query)["token"][0]


class PasswordResetSuite(unittest.TestCase):
    @classmethod
    def tearDownClass(cls):
        if os.path.exists(TEST_DB_PATH):
            os.remove(TEST_DB_PATH)

    def setUp(self):
        auth._rate_limit_store.clear()
        self.db = SessionLocal()
        # Clean user/token/audit tables before each test
        self.db.query(models.PasswordResetToken).delete()
        self.db.query(models.AdminAuditLog).delete()
        self.db.query(models.AuthEvent).delete()
        self.db.query(models.User).delete()
        self.db.commit()

        now_ts = int(time.time())
        self.user = models.User(
            email="student1@example.com",
            username="studentone",
            hashed_password=auth.get_password_hash(STRONG_PW_1),
            role="user",
            created_at=now_ts,
        )
        self.admin = models.User(
            email="admin@example.com",
            username="adminone",
            hashed_password=auth.get_password_hash(STRONG_PW_1),
            role="admin",
            created_at=now_ts,
        )
        self.db.add_all([self.user, self.admin])
        self.db.commit()
        self.db.refresh(self.user)
        self.db.refresh(self.admin)

        self.client = TestClient(main.app)

    def tearDown(self):
        self.db.close()

    def _login(self, identifier: str, password: str) -> dict:
        res = self.client.post("/api/auth/login", json={"email": identifier, "password": password})
        self.assertEqual(res.status_code, 200, res.text)
        return res.json()

    def test_01_email_config_and_unconfigured_503(self):
        env_clear = {
            "EMAIL_PROVIDER": "auto",
            "RESEND_API_KEY": "",
            "BREVO_API_KEY": "",
            "SMTP_HOST": "",
            "EMAIL_FROM": "",
        }
        with patch.dict(os.environ, env_clear, clear=False):
            cfg = self.client.get("/api/auth/password-reset/config")
            self.assertEqual(cfg.status_code, 200)
            body = cfg.json()
            self.assertFalse(body["email_enabled"])
            self.assertEqual(body["expires_minutes"], auth.PASSWORD_RESET_EXPIRE_MINUTES)

            resp = self.client.post("/api/auth/forgot-password", json={"email": "student1@example.com"})
            self.assertEqual(resp.status_code, 503)

        with patch.dict(os.environ, {"RESEND_API_KEY": "re_test_123", "EMAIL_FROM": "no-reply@test.dev"}):
            cfg = self.client.get("/api/auth/password-reset/config")
            self.assertEqual(cfg.status_code, 200)
            self.assertTrue(cfg.json()["email_enabled"])
            self.assertEqual(cfg.json()["provider"], "resend")

    def test_02_email_provider_adapters_unit(self):
        mock_ok = MagicMock(status_code=200)
        with patch.dict(
            os.environ,
            {"EMAIL_PROVIDER": "resend", "RESEND_API_KEY": "re_key", "EMAIL_FROM": "no-reply@dental.dev"},
            clear=False,
        ), patch("email_service.requests.post", return_value=mock_ok) as post_mock:
            ok, prov = email_service.send_password_reset_email(
                to_email="u@example.com",
                username="user<script>",
                reset_url="https://dental-nl-exam.vercel.app/reset-password?token=abc",
            )
            self.assertTrue(ok)
            self.assertEqual(prov, "resend")
            sent_json = post_mock.call_args.kwargs["json"]
            self.assertNotIn("<script>", sent_json["html"])
            self.assertIn("&lt;script&gt;", sent_json["html"])

        with patch.dict(
            os.environ,
            {"EMAIL_PROVIDER": "brevo", "BREVO_API_KEY": "xkeysib_test", "EMAIL_FROM": "no-reply@dental.dev"},
            clear=False,
        ), patch("email_service.requests.post", return_value=mock_ok):
            ok, prov = email_service.send_password_reset_email(
                to_email="u@example.com",
                username="studentone",
                reset_url="https://dental-nl-exam.vercel.app/reset-password?token=abc",
            )
            self.assertTrue(ok)
            self.assertEqual(prov, "brevo")

        smtp_instance = MagicMock()
        smtp_ctx = MagicMock()
        smtp_ctx.__enter__.return_value = smtp_instance
        with patch.dict(
            os.environ,
            {
                "EMAIL_PROVIDER": "smtp",
                "SMTP_HOST": "smtp.gmail.com",
                "SMTP_PORT": "587",
                "SMTP_USER": "mailer@gmail.com",
                "SMTP_PASS": "apppass",
                "SMTP_USE_TLS": "true",
            },
            clear=False,
        ), patch("email_service.smtplib.SMTP", return_value=smtp_ctx) as smtp_cls:
            ok, prov = email_service.send_password_reset_email(
                to_email="u@example.com",
                username="studentone",
                reset_url="https://dental-nl-exam.vercel.app/reset-password?token=abc",
            )
            self.assertTrue(ok)
            self.assertEqual(prov, "smtp")
            smtp_cls.assert_called_once()
            smtp_instance.starttls.assert_called_once()
            smtp_instance.login.assert_called_once_with("mailer@gmail.com", "apppass")
            smtp_instance.send_message.assert_called_once()

        with patch.dict(
            os.environ,
            {
                "EMAIL_PROVIDER": "smtp",
                "SMTP_HOST": "smtp.gmail.com",
                "SMTP_PORT": "465",
                "SMTP_USER": "mailer@gmail.com",
                "SMTP_PASS": "apppass",
            },
            clear=False,
        ), patch("email_service.smtplib.SMTP_SSL", return_value=smtp_ctx) as smtp_ssl_cls:
            ok, prov = email_service.send_password_reset_email(
                to_email="u@example.com",
                username="studentone",
                reset_url="https://dental-nl-exam.vercel.app/reset-password?token=abc",
            )
            self.assertTrue(ok)
            self.assertEqual(prov, "smtp")
            smtp_ssl_cls.assert_called_once()

    def test_03_forgot_password_enumeration_hash_and_host_spoof_protection(self):
        sent_calls = []

        def _fake_send(*, to_email, username, reset_url, expires_minutes=30):
            sent_calls.append({"to": to_email, "url": reset_url})
            return True, "resend"

        with patch("email_service.is_email_configured", return_value=True), patch(
            "email_service.send_password_reset_email", side_effect=_fake_send
        ), patch.dict(os.environ, {"APP_BASE_URL": ""}, clear=False):
            # Unknown email returns same 200 payload and sends nothing
            r_unknown = self.client.post("/api/auth/forgot-password", json={"email": "nobody@example.com"})
            self.assertEqual(r_unknown.status_code, 200)
            self.assertEqual(len(sent_calls), 0)

            # Known email with spoofed Host / X-Forwarded-Host / untrusted Origin must ignore attacker domains
            r_known = self.client.post(
                "/api/auth/forgot-password",
                json={"email": "STUDENT1@example.com"},
                headers={
                    "Host": "evil.attacker.com",
                    "X-Forwarded-Host": "evil.attacker.com",
                    "Origin": "https://evil.attacker.com",
                },
            )
            self.assertEqual(r_known.status_code, 200)
            self.assertEqual(r_known.json(), r_unknown.json())
            self.assertEqual(len(sent_calls), 1)
            reset_url = sent_calls[0]["url"]
            self.assertFalse(reset_url.startswith("https://evil.attacker.com"))
            self.assertTrue(reset_url.startswith("http://localhost:5173/reset-password?token="))

            raw_token = _extract_token(reset_url)
            row = self.db.query(models.PasswordResetToken).filter_by(user_id=self.user.id).first()
            self.assertIsNotNone(row)
            self.assertNotEqual(row.token_hash, raw_token)
            self.assertEqual(row.token_hash, auth.hash_reset_token(raw_token))

            # Immediate 2nd request triggers per-user 120s cooldown: returns 200 without sending 2nd email
            r_cool = self.client.post("/api/auth/forgot-password", json={"email": "student1@example.com"})
            self.assertEqual(r_cool.status_code, 200)
            self.assertEqual(len(sent_calls), 1)

    def test_04_delivery_failure_revokes_token_and_ip_db_cap(self):
        with patch("email_service.is_email_configured", return_value=True), patch(
            "email_service.send_password_reset_email", return_value=(False, "resend_http_500")
        ):
            r = self.client.post("/api/auth/forgot-password", json={"email": "student1@example.com"})
            self.assertEqual(r.status_code, 503)
            row = self.db.query(models.PasswordResetToken).filter_by(user_id=self.user.id).first()
            self.assertIsNotNone(row)
            self.assertIsNotNone(row.revoked_at)

        # Seed DB-backed hourly self-service requests to test IP cap (15/hr)
        now_ts = int(time.time())
        for i in range(auth.PASSWORD_RESET_IP_HOURLY_MAX):
            self.db.add(
                models.PasswordResetToken(
                    user_id=self.user.id,
                    token_hash=auth.hash_reset_token(f"seed_token_{i}"),
                    expires_at=now_ts + 1800,
                    created_by_admin_id=None,
                    request_ip="testclient",
                    created_at=now_ts - 10,
                )
            )
        self.db.commit()
        auth._rate_limit_store.clear()

        with patch("email_service.is_email_configured", return_value=True):
            r_cap = self.client.post("/api/auth/forgot-password", json={"email": "student1@example.com"})
            self.assertEqual(r_cap.status_code, 429)

    def test_05_validate_and_reset_lifecycle_session_revocation_and_2fa_preserved(self):
        # Enable 2FA on user to ensure password reset preserves 2FA
        b32 = totp_service.generate_totp_secret()
        self.user.two_factor_enabled = 1
        self.user.totp_secret_enc = totp_service.encrypt_totp_secret(b32, auth.SECRET_KEY)
        self.db.add(self.user)
        self.db.commit()

        # Issue an existing session access + refresh token before password reset
        old_access = auth.create_access_token(
            {"sub": self.user.username, "pwd_sig": auth._password_fingerprint(self.user.hashed_password)}
        )
        old_refresh = auth.create_refresh_token(
            {"sub": self.user.username, "pwd_sig": auth._password_fingerprint(self.user.hashed_password)}
        )

        # Confirm old access token works before reset
        me_before = self.client.get("/api/auth/me", headers={"Authorization": f"Bearer {old_access}"})
        self.assertEqual(me_before.status_code, 200)

        # Issue token 1, then supersede with token 2 (token 1 must become revoked)
        raw_1, _exp1, _row1 = auth.create_password_reset_token(self.db, self.user, request_ip="127.0.0.1")
        raw_2, _exp2, _row2 = auth.create_password_reset_token(self.db, self.user, request_ip="127.0.0.1")

        v_revoked = self.client.get("/api/auth/reset-password/validate", params={"token": raw_1})
        self.assertEqual(v_revoked.status_code, 200)
        self.assertFalse(v_revoked.json()["valid"])
        self.assertEqual(v_revoked.json()["reason"], "revoked")

        v_invalid = self.client.get("/api/auth/reset-password/validate", params={"token": "nonexistent_token_123456"})
        self.assertEqual(v_invalid.json()["reason"], "invalid")

        # Validate active token 2: must NOT expose raw email
        v_ok = self.client.get("/api/auth/reset-password/validate", params={"token": raw_2})
        self.assertEqual(v_ok.status_code, 200)
        v_body = v_ok.json()
        self.assertTrue(v_body["valid"])
        self.assertTrue(v_body["two_factor_enabled"])
        self.assertNotIn("student1@example.com", str(v_body))

        # Reject weak password (422)
        r_weak = self.client.post(
            "/api/auth/reset-password",
            json={"token": raw_2, "new_password": "weak"},
        )
        self.assertEqual(r_weak.status_code, 422)

        # Reject same-as-current password without consuming token (400)
        r_same = self.client.post(
            "/api/auth/reset-password",
            json={"token": raw_2, "new_password": STRONG_PW_1},
        )
        self.assertEqual(r_same.status_code, 400)
        self.assertTrue(self.client.get("/api/auth/reset-password/validate", params={"token": raw_2}).json()["valid"])

        # Confirm reset with new strong password
        r_reset = self.client.post(
            "/api/auth/reset-password",
            json={"token": raw_2, "new_password": STRONG_PW_2},
        )
        self.assertEqual(r_reset.status_code, 200, r_reset.text)
        self.assertTrue(r_reset.json()["two_factor_enabled"])

        # Token 2 must be single-use: validate shows 'used' and replay fails with 400
        v_used = self.client.get("/api/auth/reset-password/validate", params={"token": raw_2})
        self.assertFalse(v_used.json()["valid"])
        self.assertEqual(v_used.json()["reason"], "used")

        r_replay = self.client.post(
            "/api/auth/reset-password",
            json={"token": raw_2, "new_password": STRONG_PW_3},
        )
        self.assertEqual(r_replay.status_code, 400)

        # Pre-existing access AND refresh tokens must immediately fail (401 via pwd_sig)
        me_after = self.client.get("/api/auth/me", headers={"Authorization": f"Bearer {old_access}"})
        self.assertEqual(me_after.status_code, 401)
        ref_after = self.client.post("/api/auth/refresh", json={"refresh_token": old_refresh})
        self.assertEqual(ref_after.status_code, 401)

        # Old password rejected, new password passes and still demands 2FA challenge!
        old_login = self.client.post("/api/auth/login", json={"email": "student1@example.com", "password": STRONG_PW_1})
        self.assertEqual(old_login.status_code, 401)

        new_login = self._login("student1@example.com", STRONG_PW_2)
        self.assertTrue(new_login["requires_2fa"])
        self.assertTrue(new_login["challenge_token"])

        # Expired token test
        raw_exp, _e, row_exp = auth.create_password_reset_token(self.db, self.user, request_ip="127.0.0.1")
        row_exp.expires_at = int(time.time()) - 5
        self.db.add(row_exp)
        self.db.commit()
        v_exp = self.client.get("/api/auth/reset-password/validate", params={"token": raw_exp})
        self.assertEqual(v_exp.json()["reason"], "expired")

    def test_06_admin_reset_link_audit_and_security_metrics(self):
        user_tok = self._login("studentone", STRONG_PW_1)["access_token"]
        admin_tok = self._login("adminone", STRONG_PW_1)["access_token"]

        # Non-admin must get 403
        r_forbidden = self.client.post(
            f"/api/admin/users/{self.user.id}/reset-link",
            headers={"Authorization": f"Bearer {user_tok}"},
            json={"expires_minutes": 30, "send_email": False},
        )
        self.assertEqual(r_forbidden.status_code, 403)

        # Admin issues reset link
        r_issue = self.client.post(
            f"/api/admin/users/{self.user.id}/reset-link",
            headers={"Authorization": f"Bearer {admin_tok}"},
            json={"expires_minutes": 30, "send_email": False},
        )
        self.assertEqual(r_issue.status_code, 200, r_issue.text)
        data = r_issue.json()
        raw_token = _extract_token(data["reset_url"])
        self.assertFalse(data["email_sent"])

        # AdminAuditLog must NOT contain raw token
        audit = self.db.query(models.AdminAuditLog).filter_by(action="admin_password_reset_link").first()
        self.assertIsNotNone(audit)
        self.assertNotIn(raw_token, audit.details_json or "")

        # User completes reset with admin link
        r_done = self.client.post(
            "/api/auth/reset-password",
            json={"token": raw_token, "new_password": STRONG_PW_3},
        )
        self.assertEqual(r_done.status_code, 200, r_done.text)

        # Admin security telemetry counts password_reset_success in password_changes
        sec = self.client.get(
            "/api/admin/security",
            headers={"Authorization": f"Bearer {admin_tok}"},
        )
        self.assertEqual(sec.status_code, 200, sec.text)
        self.assertGreaterEqual(sec.json()["kpis"]["password_changes"], 1)


if __name__ == "__main__":
    unittest.main()
