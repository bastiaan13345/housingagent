import asyncio
import logging
from datetime import datetime

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger

from backend.database import async_session, init_db
from backend.models import (
    Listing,
    SourceConfig,
    HistoryEntry,
    CriteriaProfile,
    UserProfile,
    NotificationConfig,
)
from backend.scrapers import SCRAPERS
from backend.services.matcher import match_listing
from backend.services.responder import auto_respond_to_listing
from backend.services.notifier import dispatch_notifications

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()
_active_jobs = {}


async def run_scrape(source_name: str):
    """Run a single scraper and store results."""
    logger.info(f"[Scheduler] Starting scrape: {source_name}")
    scraper_class = SCRAPERS.get(source_name)
    if not scraper_class:
        logger.error(f"[Scheduler] Unknown scraper: {source_name}")
        return

    scraper = scraper_class()

    async with async_session() as db:
        try:
            listings = await scraper.scrape()
            new_count = 0

            for listing_data in listings:
                # Check if already exists
                existing = await db.get(Listing, listing_data["id"])
                if existing:
                    continue

                listing = Listing(**listing_data)
                db.add(listing)
                new_count += 1

            # Update source config
            from sqlalchemy import select

            result = await db.execute(
                select(SourceConfig).where(SourceConfig.name == source_name)
            )
            source = result.scalar_one_or_none()
            if source:
                source.last_scraped = datetime.utcnow()
                source.last_scrape_count = len(listings)
                source.last_scrape_status = "success"
                source.last_scrape_error = ""

            # Log scrape
            history = HistoryEntry(
                entry_type="scrape",
                source=source_name,
                message=f"Scraped {len(listings)} listings ({new_count} new)",
                success=True,
            )
            db.add(history)
            await db.commit()

            # Run matching for new listings
            if new_count > 0:
                await _run_matching(db)

            logger.info(
                f"[Scheduler] {source_name}: {len(listings)} found, {new_count} new"
            )

        except Exception as e:
            logger.error(f"[Scheduler] {source_name} failed: {e}")
            # Update source with error
            from sqlalchemy import select

            result = await db.execute(
                select(SourceConfig).where(SourceConfig.name == source_name)
            )
            source = result.scalar_one_or_none()
            if source:
                source.last_scraped = datetime.utcnow()
                source.last_scrape_status = "error"
                source.last_scrape_error = str(e)

            history = HistoryEntry(
                entry_type="scrape",
                source=source_name,
                message=f"Scrape failed: {e}",
                success=False,
            )
            db.add(history)
            await db.commit()


async def _run_matching(db):
    """Match new listings against criteria profiles."""
    from sqlalchemy import select

    # Get active criteria
    criteria_result = await db.execute(
        select(CriteriaProfile).where(CriteriaProfile.is_active == True)
    )
    criteria_profiles = criteria_result.scalars().all()

    # Get new unmatched listings
    listings_result = await db.execute(
        select(Listing).where(
            Listing.matched_criteria == False, Listing.status == "new"
        )
    )
    listings = listings_result.scalars().all()

    # Get profile for notifications
    profile_result = await db.execute(select(UserProfile).where(UserProfile.id == 1))
    profile = profile_result.scalar_one_or_none()

    # Get notification config
    notif_result = await db.execute(
        select(NotificationConfig).where(NotificationConfig.id == 1)
    )
    notif_config = notif_result.scalar_one_or_none()

    for listing in listings:
        for criteria in criteria_profiles:
            if match_listing(listing, criteria):
                listing.matched_criteria = True

                # Auto-respond if enabled
                if criteria.auto_respond_enabled and profile:
                    await auto_respond_to_listing(listing, criteria, profile, db)

                # Send notifications
                if notif_config and profile:
                    listing_dict = {
                        "id": listing.id,
                        "title": listing.title,
                        "address": listing.address,
                        "url": listing.url,
                        "price_month": listing.price_month,
                        "size_m2": listing.size_m2,
                        "source": listing.source,
                    }
                    if notif_config.notify_new_match:
                        await dispatch_notifications(
                            listing_dict, notif_config, profile
                        )

                break  # One match per profile is enough

    await db.commit()


def trigger_single_scrape(source_name: str):
    """Trigger a single scrape run for a specific source."""
    asyncio.create_task(run_scrape(source_name))


async def start_scheduler():
    """Start the APScheduler with all configured sources."""
    await init_db()

    async with async_session() as db:
        from sqlalchemy import select

        result = await db.execute(
            select(SourceConfig).where(SourceConfig.is_active == True)
        )
        sources = result.scalars().all()

        for source in sources:
            job_id = f"scrape_{source.name}"
            if job_id in _active_jobs:
                scheduler.remove_job(job_id)

            scheduler.add_job(
                run_scrape,
                trigger=IntervalTrigger(minutes=source.scrape_interval_minutes),
                args=[source.name],
                id=job_id,
                name=f"Scrape {source.name}",
                replace_existing=True,
            )
            _active_jobs[source.name] = job_id
            logger.info(
                f"[Scheduler] Scheduled {source.name} every {source.scrape_interval_minutes}min"
            )

    if not scheduler.running:
        scheduler.start()
    logger.info("[Scheduler] Started")


def stop_scheduler():
    """Stop the scheduler."""
    if scheduler.running:
        scheduler.shutdown(wait=False)
