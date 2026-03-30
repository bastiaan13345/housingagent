import logging
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime

logger = logging.getLogger(__name__)


async def send_email_response(
    listing: dict, letter: str, profile, crypto_decrypt=None
) -> bool:
    """Send a motivation letter via email (SMTP)."""
    if not profile.smtp_host or not profile.smtp_user:
        logger.error("SMTP not configured in profile")
        return False

    try:
        if crypto_decrypt:
            from backend.crypto import decrypt

            password = decrypt(profile.smtp_password)
        else:
            password = profile.smtp_password

        msg = MIMEMultipart()
        msg["From"] = profile.smtp_from or profile.smtp_user
        msg["To"] = listing.get("contact_email", "")
        msg["Subject"] = (
            f"Interest in {listing.get('title', 'rental listing')} - {listing.get('address', '')}"
        )

        msg.attach(MIMEText(letter, "plain", "utf-8"))

        with smtplib.SMTP(profile.smtp_host, profile.smtp_port) as server:
            server.starttls()
            server.login(profile.smtp_user, password)
            server.send_message(msg)

        logger.info(f"Email sent for listing {listing.get('id')}")
        return True
    except Exception as e:
        logger.error(f"Failed to send email: {e}")
        return False


async def send_telegram_notification(message: str, profile) -> bool:
    """Send a notification via Telegram bot."""
    if not profile.telegram_bot_token or not profile.telegram_chat_id:
        return False
    try:
        from backend.crypto import decrypt

        token = decrypt(profile.telegram_bot_token)
        import httpx

        async with httpx.AsyncClient() as client:
            resp = await client.post(
                f"https://api.telegram.org/bot{token}/sendMessage",
                json={
                    "chat_id": profile.telegram_chat_id,
                    "text": message[:4096],
                    "parse_mode": "HTML",
                },
            )
            return resp.status_code == 200
    except Exception as e:
        logger.error(f"Telegram notification failed: {e}")
        return False


async def dispatch_notifications(listing: dict, notification_config, profile):
    """Dispatch notifications for a new listing match."""
    message = f"""🏠 <b>New Listing Match!</b>

<b>{listing.get("title", "Unknown")}</b>
📍 {listing.get("address", "Unknown")}
💰 €{listing.get("price_month", 0)}/month
📐 {listing.get("size_m2", "?")} m2
🔗 <a href="{listing.get("url", "#")}">View Listing</a>"""

    results = {}
    if notification_config.telegram_enabled and profile.telegram_bot_token:
        results["telegram"] = await send_telegram_notification(message, profile)

    return results
