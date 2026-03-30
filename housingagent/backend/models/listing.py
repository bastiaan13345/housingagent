import enum
from datetime import datetime, date
from sqlalchemy import (
    Column,
    String,
    Float,
    Integer,
    Boolean,
    DateTime,
    Date,
    Text,
    Enum,
    JSON,
)
from backend.database import Base


class ListingType(str, enum.Enum):
    studio = "studio"
    apartment = "apartment"
    room = "room"
    house = "house"


class FurnishedStatus(str, enum.Enum):
    furnished = "furnished"
    upholstered = "upholstered"
    unfurnished = "unfurnished"


class ListingStatus(str, enum.Enum):
    new = "new"
    seen = "seen"
    applied = "applied"
    rejected = "rejected"
    archived = "archived"


class Listing(Base):
    __tablename__ = "listings"

    id = Column(String, primary_key=True)
    source = Column(String, nullable=False, index=True)
    title = Column(String, nullable=False)
    url = Column(String, nullable=False, unique=True)
    address = Column(String, default="")
    neighborhood = Column(String, default="")
    city = Column(String, default="Groningen")
    type = Column(Enum(ListingType), default=ListingType.studio)
    price_month = Column(Float, default=0)
    utilities_included = Column(Boolean, default=False)
    size_m2 = Column(Float, nullable=True)
    rooms = Column(Integer, nullable=True)
    furnished = Column(Enum(FurnishedStatus), default=FurnishedStatus.unfurnished)
    available_from = Column(Date, nullable=True)
    images = Column(JSON, default=list)
    description = Column(Text, default="")
    contact_email = Column(String, nullable=True)
    contact_phone = Column(String, nullable=True)
    contact_form_url = Column(String, nullable=True)
    scraped_at = Column(DateTime, default=datetime.utcnow)
    status = Column(Enum(ListingStatus), default=ListingStatus.new, index=True)
    matched_criteria = Column(Boolean, default=False)
    auto_responded = Column(Boolean, default=False)
    response_sent_at = Column(DateTime, nullable=True)
    notes = Column(Text, default="")
    ai_score = Column(Integer, default=0)
    ai_summary = Column(Text, default="")
