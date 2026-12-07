"""Transactional email delivery for password reset links (Resend, Brevo, or SMTP).

Zero extra dependencies beyond `requests` (already installed) and Python stdlib
`smtplib`/`ssl`/`email.message`. Never logs raw reset tokens or credentials.
"""

from __future__ import annotations

import html
import logging
import os
import smtplib
import ssl
from email.message import EmailMessage
from email.utils import formataddr
from typing import Optional, Tuple

import requests

logger = logging.getLogger(__name__)

_REQUEST_TIMEOUT_SECONDS = 10
_SUPPORT_HOTLINE = "062-259-4952"


def _env(name: str, default: str = "") -> str:
    return (os.environ.get(name) or default).strip()


def _is_truthy(val: str, default: bool = False) -> bool:
    if not val:
        return default
    return val.strip().lower() in ("1", "true", "yes", "on")


def resolve_email_provider() -> Optional[str]:
    """Return active email provider name ('resend' | 'brevo' | 'smtp') or None if unconfigured."""
    explicit = _env("EMAIL_PROVIDER", "auto").lower()
    if explicit in ("disabled", "none", "off", "false"):
        return None

    has_resend = bool(_env("RESEND_API_KEY") and _env("EMAIL_FROM"))
    has_brevo = bool(_env("BREVO_API_KEY") and _env("EMAIL_FROM"))
    has_smtp = bool(_env("SMTP_HOST") and (_env("EMAIL_FROM") or _env("SMTP_USER")))

    if explicit == "resend":
        return "resend" if has_resend else None
    if explicit == "brevo":
        return "brevo" if has_brevo else None
    if explicit == "smtp":
        return "smtp" if has_smtp else None

    # Auto-detect priority: Resend -> Brevo -> SMTP
    if has_resend:
        return "resend"
    if has_brevo:
        return "brevo"
    if has_smtp:
        return "smtp"
    return None


def is_email_configured() -> bool:
    """Return True when a valid email delivery provider is configured."""
    return resolve_email_provider() is not None


def _build_reset_email_bodies(
    *,
    username: str,
    reset_url: str,
    expires_minutes: int,
) -> Tuple[str, str, str]:
    safe_user = html.escape(username or "ผู้ใช้งาน")
    safe_url = html.escape(reset_url, quote=True)
    subject = "รีเซ็ตรหัสผ่านบัญชี NL Dental Treasury"

    text_body = (
        f"สวัสดีคุณ {username or 'ผู้ใช้งาน'},\n\n"
        "เราได้รับคำขอตั้งรหัสผ่านใหม่สำหรับบัญชี NL Dental Treasury ของคุณ\n"
        f"กรุณาเปิดลิงก์ด้านล่างภายใน {expires_minutes} นาทีเพื่อตั้งรหัสผ่านใหม่ (ลิงก์ใช้ได้ครั้งเดียว):\n\n"
        f"{reset_url}\n\n"
        "หากคุณไม่ได้เป็นผู้ส่งคำขอนี้ สามารถเพิกเฉยต่ออีเมลฉบับนี้ได้ รหัสผ่านเดิมของคุณจะไม่ถูกเปลี่ยนแปลง\n"
        f"หากติดปัญหาสามารถติดต่อผู้ดูแลระบบได้ที่ {_SUPPORT_HOTLINE}\n\n"
        "NL Dental Treasury"
    )

    html_body = f"""<!doctype html>
<html lang="th">
  <body style="margin:0;padding:24px;background-color:#f4f7fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans Thai',sans-serif;color:#111827;">
    <div style="max-width:540px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#0f766e;padding:20px 24px;color:#ffffff;">
        <div style="font-size:13px;opacity:0.9;letter-spacing:0.04em;">NL DENTAL TREASURY</div>
        <h1 style="margin:6px 0 0;font-size:20px;line-height:1.35;">คำขอตั้งรหัสผ่านใหม่ (Password Reset)</h1>
      </div>
      <div style="padding:24px;">
        <p style="margin:0 0 14px;font-size:15px;line-height:1.6;">สวัสดีคุณ <strong>{safe_user}</strong>,</p>
        <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#334155;">
          เราได้รับคำขอรีเซ็ตรหัสผ่านสำหรับบัญชีของคุณ กดปุ่มด้านล่างเพื่อตั้งรหัสผ่านใหม่
          ลิงก์นี้ใช้ได้ <strong>ครั้งเดียว</strong> และจะหมดอายุใน <strong>{expires_minutes} นาที</strong>
        </p>
        <div style="margin:24px 0;text-align:center;">
          <a href="{safe_url}"
             style="display:inline-block;background:#0f766e;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:12px 26px;border-radius:8px;">
            ตั้งรหัสผ่านใหม่ (Reset Password)
          </a>
        </div>
        <p style="margin:0 0 8px;font-size:13px;color:#64748b;">
          หากกดปุ่มไม่ได้ สามารถคัดลอกลิงก์ด้านล่างไปเปิดในเบราว์เซอร์:
        </p>
        <p style="margin:0 0 18px;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:12px;word-break:break-all;color:#0f172a;">
          {safe_url}
        </p>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:18px 0;" />
        <p style="margin:0;font-size:12.5px;line-height:1.55;color:#64748b;">
          หากคุณไม่ได้ส่งคำขอนี้ สามารถละเว้นอีเมลฉบับนี้ได้ทันที บัญชีและรหัสผ่านของคุณจะไม่ถูกเปลี่ยนแปลง
          หากต้องการความช่วยเหลือ ติดต่อผู้ดูแลระบบโทร {_SUPPORT_HOTLINE}
        </p>
      </div>
    </div>
  </body>
</html>"""

    return subject, text_body, html_body


def _send_via_resend(
    *,
    to_email: str,
    subject: str,
    text_body: str,
    html_body: str,
) -> Tuple[bool, str]:
    api_key = _env("RESEND_API_KEY")
    from_email = _env("EMAIL_FROM")
    from_name = _env("EMAIL_FROM_NAME", "NL Dental Treasury")
    from_header = formataddr((from_name, from_email)) if "<" not in from_email else from_email

    try:
        resp = requests.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "from": from_header,
                "to": [to_email],
                "subject": subject,
                "html": html_body,
                "text": text_body,
            },
            timeout=_REQUEST_TIMEOUT_SECONDS,
        )
        if 200 <= resp.status_code < 300:
            return True, "resend"
        logger.warning("Resend email delivery failed with status=%s", resp.status_code)
        return False, f"resend_http_{resp.status_code}"
    except Exception as exc:
        logger.warning("Resend email delivery exception: %s", type(exc).__name__)
        return False, f"resend_{type(exc).__name__}"


def _send_via_brevo(
    *,
    to_email: str,
    username: str,
    subject: str,
    text_body: str,
    html_body: str,
) -> Tuple[bool, str]:
    api_key = _env("BREVO_API_KEY")
    from_email = _env("EMAIL_FROM")
    from_name = _env("EMAIL_FROM_NAME", "NL Dental Treasury")

    try:
        resp = requests.post(
            "https://api.brevo.com/v3/smtp/email",
            headers={
                "api-key": api_key,
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            json={
                "sender": {"name": from_name, "email": from_email},
                "to": [{"email": to_email, "name": username or to_email}],
                "subject": subject,
                "htmlContent": html_body,
                "textContent": text_body,
            },
            timeout=_REQUEST_TIMEOUT_SECONDS,
        )
        if 200 <= resp.status_code < 300:
            return True, "brevo"
        logger.warning("Brevo email delivery failed with status=%s", resp.status_code)
        return False, f"brevo_http_{resp.status_code}"
    except Exception as exc:
        logger.warning("Brevo email delivery exception: %s", type(exc).__name__)
        return False, f"brevo_{type(exc).__name__}"


def _send_via_smtp(
    *,
    to_email: str,
    subject: str,
    text_body: str,
    html_body: str,
) -> Tuple[bool, str]:
    host = _env("SMTP_HOST")
    try:
        port = int(_env("SMTP_PORT", "587"))
    except ValueError:
        port = 587
    user = _env("SMTP_USER")
    password = _env("SMTP_PASS")
    from_email = _env("EMAIL_FROM") or user
    from_name = _env("EMAIL_FROM_NAME", "NL Dental Treasury")
    use_ssl = _is_truthy(_env("SMTP_USE_SSL"), default=(port == 465))
    use_tls = _is_truthy(_env("SMTP_USE_TLS"), default=not use_ssl)

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = formataddr((from_name, from_email))
    msg["To"] = to_email
    msg.set_content(text_body)
    msg.add_alternative(html_body, subtype="html")

    ssl_ctx = ssl.create_default_context()
    try:
        if use_ssl:
            with smtplib.SMTP_SSL(host, port, timeout=_REQUEST_TIMEOUT_SECONDS, context=ssl_ctx) as server:
                if user and password:
                    server.login(user, password)
                server.send_message(msg)
        else:
            with smtplib.SMTP(host, port, timeout=_REQUEST_TIMEOUT_SECONDS) as server:
                server.ehlo()
                if use_tls:
                    server.starttls(context=ssl_ctx)
                    server.ehlo()
                if user and password:
                    server.login(user, password)
                server.send_message(msg)
        return True, "smtp"
    except Exception as exc:
        logger.warning("SMTP email delivery exception: %s", type(exc).__name__)
        return False, f"smtp_{type(exc).__name__}"


def send_password_reset_email(
    *,
    to_email: str,
    username: str,
    reset_url: str,
    expires_minutes: int = 30,
) -> Tuple[bool, str]:
    """Send password reset email using the configured provider.

    Returns (True, provider_name) on success, or (False, short_reason) on failure.
    """
    provider = resolve_email_provider()
    if not provider:
        return False, "not_configured"

    subject, text_body, html_body = _build_reset_email_bodies(
        username=username,
        reset_url=reset_url,
        expires_minutes=expires_minutes,
    )

    if provider == "resend":
        return _send_via_resend(
            to_email=to_email,
            subject=subject,
            text_body=text_body,
            html_body=html_body,
        )
    if provider == "brevo":
        return _send_via_brevo(
            to_email=to_email,
            username=username,
            subject=subject,
            text_body=text_body,
            html_body=html_body,
        )
    if provider == "smtp":
        return _send_via_smtp(
            to_email=to_email,
            subject=subject,
            text_body=text_body,
            html_body=html_body,
        )
    return False, "unsupported_provider"
