import enum
from datetime import datetime
from sqlalchemy import (
    Column,
    String,
    Float,
    Integer,
    Boolean,
    DateTime,
    Text,
    Enum,
    JSON,
)
from backend.database import Base


class CriteriaProfile(Base):
    __tablename__ = "criteria_profiles"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)

    # Type filter
    type_filter = Column(JSON, default=["studio", "apartment"])  # list of types

    # Price range
    price_min = Column(Float, default=0)
    price_max = Column(Float, default=2000)

    # Size
    size_min = Column(Float, default=0)

    # Location
    max_distance_km = Column(Float, nullable=True)
    center_lat = Column(Float, default=53.2194)
    center_lng = Column(Float, default=6.5665)

    # Furnished preference
    furnished_pref = Column(
        String, default="any"
    )  # any, furnished, upholstered, unfurnished

    # Available from
    available_from = Column(DateTime, nullable=True)

    # Keywords
    exclude_keywords = Column(JSON, default=list)
    required_keywords = Column(JSON, default=list)

    # Sources
    include_sources = Column(JSON, default=list)  # empty = all
    exclude_sources = Column(JSON, default=list)

    # Auto-responder settings
    auto_respond_enabled = Column(Boolean, default=False)
    response_method = Column(String, default="email")  # email, contact_form, platform
    cooldown_hours = Column(Integer, default=24)
    max_responses_per_day = Column(Integer, default=5)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
