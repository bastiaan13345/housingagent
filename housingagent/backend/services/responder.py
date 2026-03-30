import logging
from datetime import datetime

logger = logging.getLogger(__name__)


async def auto_respond_to_listing(listing, criteria_profile, profile, db_session):
    """Automatically respond to a matched listing if auto-respond is enabled."""
    from backend.services.ai_service import generate_motivation_letter
    from backend.services.notifier import send_email_response
    from backend.models import HistoryEntry

    if not criteria_profile.auto_respond_enabled:
        return False

    # Check cooldown - don't re-respond within cooldown hours
    if listing.auto_responded and listing.response_sent_at:
        hours_since = (
            datetime.utcnow() - listing.response_sent_at
        ).total_seconds() / 3600
        if hours_since < criteria_profile.cooldown_hours:
            logger.info(f"Skipping {listing.id} - within cooldown period")
            return False

    # Generate letter
    letter = await generate_motivation_letter(
        listing,
        profile,
        tone=profile.tone_pref or "friendly",
        length="standard",
        language="auto",
    )

    # Send via configured method
    success = False
    if criteria_profile.response_method == "email" and listing.contact_email:
        success = await send_email_response(
            {
                "id": listing.id,
                "title": listing.title,
                "address": listing.address,
                "url": listing.url,
                "contact_email": listing.contact_email,
            },
            letter,
            profile,
            crypto_decrypt=True,
        )
    elif (
        criteria_profile.response_method == "contact_form" and listing.contact_form_url
    ):
        # Form autofill would require Playwright - placeholder
        logger.info(
            f"Contact form response not yet implemented for {listing.contact_form_url}"
        )
        success = False

    # Log the response
    history = HistoryEntry(
        entry_type="response",
        source=listing.source,
        listing_id=listing.id,
        listing_url=listing.url,
        listing_title=listing.title,
        message=f"Auto-response sent via {criteria_profile.response_method}",
        letter_used=letter,
        success=success,
    )
    db_session.add(history)

    # Update listing
    listing.auto_responded = True
    listing.response_sent_at = datetime.utcnow()

    await db_session.commit()
    return success
