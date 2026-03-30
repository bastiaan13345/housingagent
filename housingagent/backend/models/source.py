from datetime import datetime
from sqlalchemy import Column, String, Integer, Boolean, DateTime, Text, JSON
from backend.database import Base


class SourceConfig(Base):
    __tablename__ = "source_configs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False, unique=True)
    url = Column(String, default="")
    tier = Column(Integer, default=1)
    is_active = Column(Boolean, default=True)
    scrape_interval_minutes = Column(Integer, default=30)
    last_scraped = Column(DateTime, nullable=True)
    last_scrape_count = Column(Integer, default=0)
    last_scrape_status = Column(String, default="pending")  # pending, success, error
    last_scrape_error = Column(Text, default="")

    # Encrypted credentials for Tier 2
    username = Column(String, default="")
    password = Column(String, default="")  # encrypted

    # Session cookies for Playwright (encrypted JSON)
    session_cookies = Column(Text, default="")

    # Rate limiting
    min_delay_seconds = Column(Integer, default=3)
    created_at = Column(DateTime, default=datetime.utcnow)


class NotificationConfig(Base):
    __tablename__ = "notification_config"

    id = Column(Integer, primary_key=True, default=1)
    # Triggers
    notify_new_match = Column(Boolean, default=True)
    notify_response_sent = Column(Boolean, default=True)
    notify_scrape_error = Column(Boolean, default=True)

    # Channels
    email_enabled = Column(Boolean, default=False)
    telegram_enabled = Column(Boolean, default=False)

    # Quiet hours
    quiet_hours_enabled = Column(Boolean, default=False)
    quiet_start = Column(String, default="22:00")
    quiet_end = Column(String, default="08:00")

    # Digest
    daily_digest = Column(Boolean, default=False)
    digest_time = Column(String, default="09:00")


class HistoryEntry(Base):
    __tablename__ = "history"

    id = Column(Integer, primary_key=True, autoincrement=True)
    entry_type = Column(String, nullable=False)  # response, scrape, notification
    source = Column(String, default="")
    listing_id = Column(String, nullable=True)
    listing_url = Column(String, default="")
    listing_title = Column(String, default="")
    message = Column(Text, default="")
    letter_used = Column(Text, default="")
    success = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
