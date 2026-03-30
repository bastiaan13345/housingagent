import os
import hashlib
from datetime import datetime, timedelta
from contextlib import asynccontextmanager

from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, field_validator
from typing import Optional
from sqlalchemy import select, func, and_, or_, desc
from sqlalchemy.ext.asyncio import AsyncSession
from jose import jwt, JWTError
import bcrypt

from backend.database import init_db, get_db, async_session
from backend.scheduler import start_scheduler, stop_scheduler
from backend.models import (
    Listing,
    ListingType,
    ListingStatus,
    FurnishedStatus,
    CriteriaProfile,
    UserProfile,
    SourceConfig,
    NotificationConfig,
    HistoryEntry,
)
from backend.crypto import encrypt, decrypt

SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-change-me")
ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

# In-memory password hash for single-user local auth
LOCAL_PASSWORD_HASH = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    await _seed_defaults()
    await start_scheduler()
    yield
    stop_scheduler()


app = FastAPI(title="Groningen Housing Agent", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://localhost:18090"
    ).split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Helpers ─────────────────────────────────────────────────────────────────


async def _seed_defaults():
    """Seed default data on first run."""
    async with async_session() as db:
        await _do_seed(db)


async def _do_seed(db: AsyncSession):
    # Check if already seeded
    result = await db.execute(select(SourceConfig).limit(1))
    if result.scalar_one_or_none():
        return

    # Seed default sources
    DEFAULT_SOURCES = [
        {
            "name": "Pararius",
            "url": "https://www.pararius.com/apartments/groningen",
            "tier": 1,
        },
        {
            "name": "Huurwoningen",
            "url": "https://www.huurwoningen.nl/in/groningen/",
            "tier": 1,
        },
        {"name": "Funda", "url": "https://www.funda.nl/huur/groningen", "tier": 3},
        {
            "name": "RentHunter",
            "url": "https://renthunter.nl/rent/groningen/studio",
            "tier": 1,
        },
        {
            "name": "DirectWonen",
            "url": "https://directwonen.nl/en/studio-for-rent/groningen",
            "tier": 1,
        },
        {
            "name": "Stekkies",
            "url": "https://www.stekkies.com/en/for-rent/studios/groningen/",
            "tier": 1,
        },
        {
            "name": "Rentbird",
            "url": "https://rentbird.nl/en/apartments/provincie-groningen/studios",
            "tier": 1,
        },
        {
            "name": "123Wonen",
            "url": "https://www.123wonen.nl/studio-verhuur-groningen",
            "tier": 1,
        },
        {
            "name": "HousingMatchers",
            "url": "https://housingmatchers.nl/te-huur/groningen/studios",
            "tier": 1,
        },
        {"name": "Kamer.nl", "url": "https://www.kamer.nl/huren/groningen/", "tier": 1},
        {"name": "Gruno Verhuur", "url": "https://www.grunoverhuur.nl", "tier": 1},
        {"name": "DC Wonen", "url": "https://dcwonen.nl/verhuur", "tier": 1},
        {
            "name": "Rotsvast Groningen",
            "url": "https://www.rotsvast.nl/vestigingen/groningen/",
            "tier": 1,
        },
        {"name": "DVW Vastgoed", "url": "https://www.dvwvastgoed.nl", "tier": 1},
        {
            "name": "Verhuurmakelaars Groningen",
            "url": "https://www.verhuurmakelaarsgroningen.nl",
            "tier": 1,
        },
        {
            "name": "Campus Groningen",
            "url": "https://www.campusgroningen.com/huren-groningen/studio-huren-groningen",
            "tier": 1,
        },
        {"name": "Solide Verhuur", "url": "https://solideverhuur.nl", "tier": 1},
        {"name": "StudioGroningen", "url": "https://www.studiogroningen.nl", "tier": 1},
        {
            "name": "Van der Meulen Makelaars",
            "url": "https://www.vandermeulenmakelaars.nl",
            "tier": 1,
        },
        {"name": "Nijestee", "url": "https://www.nijestee.nl", "tier": 1},
        {"name": "Lefier", "url": "https://www.lefier.nl", "tier": 1},
        {
            "name": "De Huismeesters",
            "url": "https://groningenhuurt.mijndak.nl",
            "tier": 1,
        },
        {
            "name": "Kamernet",
            "url": "https://kamernet.nl/en/for-rent/studio-groningen",
            "tier": 2,
        },
        {
            "name": "Rent.nl",
            "url": "https://www.rent.nl/en/studio/groningen/",
            "tier": 2,
        },
        {"name": "SSH", "url": "https://www.sshxl.nl/en/cities/groningen", "tier": 2},
    ]
    for s in DEFAULT_SOURCES:
        db.add(SourceConfig(**s))

    # Seed default profile
    db.add(UserProfile(id=1))

    # Seed default notification config
    db.add(NotificationConfig(id=1))

    # Seed default criteria profile
    db.add(CriteriaProfile(name="Main Search", is_active=True))

    await db.commit()


def create_token(data: dict) -> str:
    to_encode = data.copy()
    to_encode["exp"] = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE)
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def verify_token(token: str) -> dict:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")


security = HTTPBearer()


async def verify_auth(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Verify JWT token from Authorization header."""
    try:
        token = credentials.credentials
        payload = verify_token(token)
        return payload
    except HTTPException:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


def listing_hash(url: str) -> str:
    return hashlib.sha256(url.encode()).hexdigest()[:16]


# ─── Auth ─────────────────────────────────────────────────────────────────────


class LoginRequest(BaseModel):
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


@app.post("/api/auth/login", response_model=LoginResponse)
async def login(req: LoginRequest):
    global LOCAL_PASSWORD_HASH
    pw_file = os.path.join(os.path.dirname(__file__), "..", "data", ".auth_hash")
    os.makedirs(os.path.dirname(pw_file), exist_ok=True)

    if not os.path.exists(pw_file):
        # First run: set password
        LOCAL_PASSWORD_HASH = bcrypt.hashpw(
            req.password.encode(), bcrypt.gensalt()
        ).decode()
        with open(pw_file, "w") as f:
            f.write(LOCAL_PASSWORD_HASH)
    else:
        if LOCAL_PASSWORD_HASH is None:
            with open(pw_file, "r") as f:
                LOCAL_PASSWORD_HASH = f.read().strip()
        if not bcrypt.checkpw(req.password.encode(), LOCAL_PASSWORD_HASH.encode()):
            raise HTTPException(status_code=401, detail="Invalid password")

    token = create_token({"sub": "local-user"})
    return LoginResponse(access_token=token)


@app.get("/api/auth/check")
async def auth_check():
    pw_file = os.path.join(os.path.dirname(__file__), "..", "data", ".auth_hash")
    return {"password_set": os.path.exists(pw_file)}


@app.get("/api/health")
async def health():
    return {"status": "ok"}


# ─── Listings ────────────────────────────────────────────────────────────────


@app.get("/api/listings")
async def get_listings(
    page: int = Query(1, ge=1),
    per_page: int = Query(50, ge=1, le=200),
    source: Optional[str] = None,
    listing_type: Optional[str] = None,
    status: Optional[str] = None,
    price_min: Optional[float] = None,
    price_max: Optional[float] = None,
    size_min: Optional[float] = None,
    size_max: Optional[float] = None,
    furnished: Optional[str] = None,
    neighborhood: Optional[str] = None,
    keyword: Optional[str] = None,
    sort_by: str = "scraped_at",
    sort_order: str = "desc",
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    query = select(Listing)
    count_query = select(func.count(Listing.id))

    filters = []
    if source:
        filters.append(Listing.source == source)
    if listing_type:
        filters.append(Listing.type == listing_type)
    if status:
        filters.append(Listing.status == status)
    if price_min is not None:
        filters.append(Listing.price_month >= price_min)
    if price_max is not None:
        filters.append(Listing.price_month <= price_max)
    if size_min is not None:
        filters.append(Listing.size_m2 >= size_min)
    if size_max is not None:
        filters.append(Listing.size_m2 <= size_max)
    if furnished:
        filters.append(Listing.furnished == furnished)
    if neighborhood:
        filters.append(Listing.neighborhood.ilike(f"%{neighborhood}%"))
    if keyword:
        filters.append(
            or_(
                Listing.title.ilike(f"%{keyword}%"),
                Listing.description.ilike(f"%{keyword}%"),
            )
        )

    if filters:
        query = query.where(and_(*filters))
        count_query = count_query.where(and_(*filters))

    # Sorting
    sort_col = getattr(Listing, sort_by, Listing.scraped_at)
    if sort_order == "desc":
        query = query.order_by(desc(sort_col))
    else:
        query = query.order_by(sort_col)

    # Pagination
    total = (await db.execute(count_query)).scalar() or 0
    query = query.offset((page - 1) * per_page).limit(per_page)
    result = await db.execute(query)
    listings = result.scalars().all()

    return {
        "listings": [_listing_to_dict(l) for l in listings],
        "total": total,
        "page": page,
        "per_page": per_page,
        "pages": (total + per_page - 1) // per_page,
    }


@app.get("/api/listings/stats")
async def listing_stats(
    db: AsyncSession = Depends(get_db), auth: dict = Depends(verify_auth)
):
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    total = (await db.execute(select(func.count(Listing.id)))).scalar() or 0
    today_count = (
        await db.execute(
            select(func.count(Listing.id)).where(Listing.scraped_at >= today)
        )
    ).scalar() or 0
    new_count = (
        await db.execute(select(func.count(Listing.id)).where(Listing.status == "new"))
    ).scalar() or 0
    applied_count = (
        await db.execute(
            select(func.count(Listing.id)).where(Listing.status == "applied")
        )
    ).scalar() or 0
    responded_count = (
        await db.execute(
            select(func.count(Listing.id)).where(Listing.auto_responded == True)
        )
    ).scalar() or 0
    active_sources = (
        await db.execute(
            select(func.count(SourceConfig.id)).where(SourceConfig.is_active == True)
        )
    ).scalar() or 0

    result = await db.execute(
        select(Listing.price_month)
        .where(Listing.price_month > 0)
        .order_by(Listing.price_month)
    )
    prices = [r[0] for r in result.fetchall()]

    return {
        "total": total,
        "today": today_count,
        "new": new_count,
        "applied": applied_count,
        "auto_responded": responded_count,
        "active_sources": active_sources,
        "price_min": min(prices) if prices else 0,
        "price_max": max(prices) if prices else 0,
        "price_median": sorted(prices)[len(prices) // 2] if prices else 0,
    }


@app.get("/api/listings/{listing_id}")
async def get_listing(
    listing_id: str,
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    result = await db.execute(select(Listing).where(Listing.id == listing_id))
    listing = result.scalar_one_or_none()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    return _listing_to_dict(listing)


class StatusUpdate(BaseModel):
    status: str
    notes: Optional[str] = None


@app.patch("/api/listings/{listing_id}/status")
async def update_listing_status(
    listing_id: str,
    update: StatusUpdate,
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    result = await db.execute(select(Listing).where(Listing.id == listing_id))
    listing = result.scalar_one_or_none()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    listing.status = update.status
    if update.notes is not None:
        listing.notes = update.notes
    await db.commit()
    return {"ok": True}


def _listing_to_dict(l: Listing) -> dict:
    return {
        "id": l.id,
        "source": l.source,
        "title": l.title,
        "url": l.url,
        "address": l.address,
        "neighborhood": l.neighborhood,
        "city": l.city,
        "type": l.type.value if isinstance(l.type, ListingType) else l.type,
        "price_month": l.price_month,
        "utilities_included": l.utilities_included,
        "size_m2": l.size_m2,
        "rooms": l.rooms,
        "furnished": l.furnished.value
        if isinstance(l.furnished, FurnishedStatus)
        else l.furnished,
        "available_from": l.available_from.isoformat() if l.available_from else None,
        "images": l.images or [],
        "description": l.description,
        "contact_email": l.contact_email,
        "contact_phone": l.contact_phone,
        "contact_form_url": l.contact_form_url,
        "scraped_at": l.scraped_at.isoformat() if l.scraped_at else None,
        "status": l.status.value if isinstance(l.status, ListingStatus) else l.status,
        "matched_criteria": l.matched_criteria,
        "auto_responded": l.auto_responded,
        "response_sent_at": l.response_sent_at.isoformat()
        if l.response_sent_at
        else None,
        "notes": l.notes,
        "ai_score": l.ai_score,
        "ai_summary": l.ai_summary,
    }


# ─── Sources ─────────────────────────────────────────────────────────────────


@app.get("/api/sources")
async def get_sources(
    db: AsyncSession = Depends(get_db), auth: dict = Depends(verify_auth)
):
    result = await db.execute(select(SourceConfig).order_by(SourceConfig.name))
    sources = result.scalars().all()
    return [_source_to_dict(s) for s in sources]


@app.post("/api/sources/{source_id}/scrape")
async def trigger_scrape(
    source_id: int,
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    result = await db.execute(select(SourceConfig).where(SourceConfig.id == source_id))
    source = result.scalar_one_or_none()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    # Trigger scrape via scheduler (imported lazily to avoid circular)
    from backend.scheduler import trigger_single_scrape

    trigger_single_scrape(source.name)
    return {"ok": True, "message": f"Scrape triggered for {source.name}"}


class SourceUpdate(BaseModel):
    is_active: Optional[bool] = None
    scrape_interval_minutes: Optional[int] = None
    username: Optional[str] = None
    password: Optional[str] = None


@app.patch("/api/sources/{source_id}")
async def update_source(
    source_id: int,
    update: SourceUpdate,
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    result = await db.execute(select(SourceConfig).where(SourceConfig.id == source_id))
    source = result.scalar_one_or_none()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    if update.is_active is not None:
        source.is_active = update.is_active
    if update.scrape_interval_minutes is not None:
        source.scrape_interval_minutes = update.scrape_interval_minutes
    if update.username is not None:
        source.username = update.username
    if update.password is not None:
        source.password = encrypt(update.password)
    await db.commit()
    return _source_to_dict(source)


def _source_to_dict(s: SourceConfig) -> dict:
    return {
        "id": s.id,
        "name": s.name,
        "url": s.url,
        "tier": s.tier,
        "is_active": s.is_active,
        "scrape_interval_minutes": s.scrape_interval_minutes,
        "last_scraped": s.last_scraped.isoformat() if s.last_scraped else None,
        "last_scrape_count": s.last_scrape_count,
        "last_scrape_status": s.last_scrape_status,
        "last_scrape_error": s.last_scrape_error,
        "has_credentials": bool(s.username),
        "min_delay_seconds": s.min_delay_seconds,
    }


# ─── Criteria ────────────────────────────────────────────────────────────────


@app.get("/api/criteria")
async def get_criteria(
    db: AsyncSession = Depends(get_db), auth: dict = Depends(verify_auth)
):
    result = await db.execute(select(CriteriaProfile).order_by(CriteriaProfile.name))
    profiles = result.scalars().all()
    return [_criteria_to_dict(p) for p in profiles]


class CriteriaCreate(BaseModel):
    name: str
    is_active: bool = True
    type_filter: list[str] = ["studio", "apartment"]
    price_min: float = 0
    price_max: float = 2000
    size_min: float = 0
    max_distance_km: Optional[float] = None
    center_lat: float = 53.2194
    center_lng: float = 6.5665
    furnished_pref: str = "any"
    available_from: Optional[str] = None
    exclude_keywords: list[str] = []
    required_keywords: list[str] = []
    include_sources: list[str] = []
    exclude_sources: list[str] = []
    auto_respond_enabled: bool = False
    response_method: str = "email"
    cooldown_hours: int = 24
    max_responses_per_day: int = 5

    @field_validator("price_max")
    @classmethod
    def price_max_positive(cls, v):
        if v < 0:
            raise ValueError("Price must be non-negative")
        if v > 10000:
            raise ValueError("Price max seems unrealistic (above 10000)")
        return v

    @field_validator("price_min")
    @classmethod
    def price_min_positive(cls, v):
        if v < 0:
            raise ValueError("Price must be non-negative")
        return v


@app.post("/api/criteria")
async def create_criteria(
    data: CriteriaCreate,
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    profile = CriteriaProfile(**data.model_dump())
    if data.available_from:
        profile.available_from = datetime.fromisoformat(data.available_from)
    db.add(profile)
    await db.commit()
    await db.refresh(profile)
    return _criteria_to_dict(profile)


@app.put("/api/criteria/{criteria_id}")
async def update_criteria(
    criteria_id: int,
    data: CriteriaCreate,
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    result = await db.execute(
        select(CriteriaProfile).where(CriteriaProfile.id == criteria_id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Criteria profile not found")
    for key, value in data.model_dump().items():
        if key == "available_from" and value:
            setattr(profile, key, datetime.fromisoformat(value))
        else:
            setattr(profile, key, value)
    await db.commit()
    return _criteria_to_dict(profile)


@app.delete("/api/criteria/{criteria_id}")
async def delete_criteria(
    criteria_id: int,
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    result = await db.execute(
        select(CriteriaProfile).where(CriteriaProfile.id == criteria_id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Criteria profile not found")
    await db.delete(profile)
    await db.commit()
    return {"ok": True}


@app.post("/api/criteria/{criteria_id}/preview")
async def preview_criteria(
    criteria_id: int,
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    result = await db.execute(
        select(CriteriaProfile).where(CriteriaProfile.id == criteria_id)
    )
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Criteria profile not found")
    from backend.services.matcher import match_listing

    # Get all listings and check which match
    all_listings = (await db.execute(select(Listing))).scalars().all()
    matches = [l for l in all_listings if match_listing(l, profile)]
    return {
        "matches": len(matches),
        "listings": [_listing_to_dict(l) for l in matches[:20]],
    }


def _criteria_to_dict(p: CriteriaProfile) -> dict:
    return {
        "id": p.id,
        "name": p.name,
        "is_active": p.is_active,
        "type_filter": p.type_filter,
        "price_min": p.price_min,
        "price_max": p.price_max,
        "size_min": p.size_min,
        "max_distance_km": p.max_distance_km,
        "center_lat": p.center_lat,
        "center_lng": p.center_lng,
        "furnished_pref": p.furnished_pref,
        "available_from": p.available_from.isoformat() if p.available_from else None,
        "exclude_keywords": p.exclude_keywords or [],
        "required_keywords": p.required_keywords or [],
        "include_sources": p.include_sources or [],
        "exclude_sources": p.exclude_sources or [],
        "auto_respond_enabled": p.auto_respond_enabled,
        "response_method": p.response_method,
        "cooldown_hours": p.cooldown_hours,
        "max_responses_per_day": p.max_responses_per_day,
    }


# ─── AI ──────────────────────────────────────────────────────────────────────


class LetterRequest(BaseModel):
    listing_id: str
    tone: str = "friendly"  # professional, friendly, student, expat
    length: str = "standard"  # short, standard, detailed
    language: str = "auto"


class ScoreRequest(BaseModel):
    listing_id: str


@app.post("/api/ai/generate-letter")
async def generate_letter(
    req: LetterRequest,
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    from backend.services.ai_service import generate_motivation_letter

    listing_result = await db.execute(
        select(Listing).where(Listing.id == req.listing_id)
    )
    listing = listing_result.scalar_one_or_none()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    profile_result = await db.execute(select(UserProfile).where(UserProfile.id == 1))
    profile = profile_result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="User profile not set up")

    letter = await generate_motivation_letter(
        listing, profile, req.tone, req.length, req.language
    )
    return {"letter": letter}


@app.post("/api/ai/score-listing")
async def score_listing(
    req: ScoreRequest,
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    from backend.services.ai_service import score_listing_ai

    listing_result = await db.execute(
        select(Listing).where(Listing.id == req.listing_id)
    )
    listing = listing_result.scalar_one_or_none()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    profile_result = await db.execute(select(UserProfile).where(UserProfile.id == 1))
    profile = profile_result.scalar_one_or_none()

    score, summary = await score_listing_ai(listing, profile)
    listing.ai_score = score
    listing.ai_summary = summary
    await db.commit()
    return {"score": score, "summary": summary}


# ─── Profile ─────────────────────────────────────────────────────────────────


@app.get("/api/profile")
async def get_profile(
    db: AsyncSession = Depends(get_db), auth: dict = Depends(verify_auth)
):
    result = await db.execute(select(UserProfile).where(UserProfile.id == 1))
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return _profile_to_dict(profile)


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    age: Optional[int] = None
    occupation: Optional[str] = None
    employer: Optional[str] = None
    monthly_income: Optional[int] = None
    current_situation: Optional[str] = None
    reason_for_moving: Optional[str] = None
    has_pets: Optional[bool] = None
    pet_description: Optional[str] = None
    is_smoker: Optional[bool] = None
    num_occupants: Optional[int] = None
    preferred_move_in: Optional[str] = None
    additional_notes: Optional[str] = None
    smtp_host: Optional[str] = None
    smtp_port: Optional[int] = None
    smtp_user: Optional[str] = None
    smtp_password: Optional[str] = None
    smtp_from: Optional[str] = None
    telegram_bot_token: Optional[str] = None
    telegram_chat_id: Optional[str] = None
    ai_provider: Optional[str] = None
    openai_api_key: Optional[str] = None
    ollama_url: Optional[str] = None
    ollama_model: Optional[str] = None
    anthropic_api_key: Optional[str] = None
    google_api_key: Optional[str] = None
    azure_openai_endpoint: Optional[str] = None
    azure_openai_key: Optional[str] = None
    custom_provider_url: Optional[str] = None
    custom_provider_key: Optional[str] = None
    custom_provider_name: Optional[str] = None
    language_pref: Optional[str] = None
    tone_pref: Optional[str] = None


@app.put("/api/profile")
async def update_profile(
    update: ProfileUpdate,
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    result = await db.execute(select(UserProfile).where(UserProfile.id == 1))
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    data = update.model_dump(exclude_unset=True)
    sensitive_fields = {
        "smtp_password",
        "telegram_bot_token",
        "openai_api_key",
        "anthropic_api_key",
        "google_api_key",
        "azure_openai_key",
        "custom_provider_key",
    }
    for key, value in data.items():
        if key in sensitive_fields and value:
            setattr(profile, key, encrypt(value))
        elif value is not None:
            setattr(profile, key, value)
    await db.commit()
    return _profile_to_dict(profile)


def _profile_to_dict(p: UserProfile) -> dict:
    return {
        "id": p.id,
        "full_name": p.full_name,
        "age": p.age,
        "occupation": p.occupation,
        "employer": p.employer,
        "monthly_income": p.monthly_income,
        "current_situation": p.current_situation,
        "reason_for_moving": p.reason_for_moving,
        "has_pets": p.has_pets,
        "pet_description": p.pet_description,
        "is_smoker": p.is_smoker,
        "num_occupants": p.num_occupants,
        "preferred_move_in": p.preferred_move_in,
        "additional_notes": p.additional_notes,
        "smtp_host": p.smtp_host,
        "smtp_port": p.smtp_port,
        "smtp_user": p.smtp_user,
        "smtp_from": p.smtp_from,
        "has_smtp_password": bool(p.smtp_password),
        "has_telegram": bool(p.telegram_bot_token),
        "ai_provider": p.ai_provider,
        "has_openai_key": bool(p.openai_api_key),
        "has_anthropic_key": bool(p.anthropic_api_key),
        "has_google_key": bool(p.google_api_key),
        "has_azure_key": bool(p.azure_openai_key),
        "has_custom_key": bool(p.custom_provider_key),
        "ollama_url": p.ollama_url,
        "ollama_model": p.ollama_model,
        "language_pref": p.language_pref,
        "tone_pref": p.tone_pref,
    }


class KeyValidationRequest(BaseModel):
    provider: str


@app.post("/api/profile/validate-key")
async def validate_api_key(
    req: KeyValidationRequest,
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    """Test if the configured API key works for a given provider."""
    from backend.services.ai_service import _get_client, _get_model, _call_ai

    profile_result = await db.execute(select(UserProfile).where(UserProfile.id == 1))
    profile = profile_result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not set up")

    try:
        client = _get_client(profile)
        model = _get_model(profile)
        result = _call_ai(
            client,
            model,
            [{"role": "user", "content": "Say OK"}],
            max_tokens=5,
            temperature=0,
        )
        if result and not str(result).startswith("[Error"):
            return {"valid": True, "message": f"{req.provider} key is valid"}
        else:
            return {"valid": False, "message": str(result) or "Unknown error"}
    except ValueError as e:
        return {"valid": False, "message": str(e)}
    except Exception as e:
        return {"valid": False, "message": f"Validation failed: {str(e)}"}


# ─── Notifications ───────────────────────────────────────────────────────────


@app.get("/api/notifications")
async def get_notifications(
    db: AsyncSession = Depends(get_db), auth: dict = Depends(verify_auth)
):
    result = await db.execute(
        select(NotificationConfig).where(NotificationConfig.id == 1)
    )
    config = result.scalar_one_or_none()
    if not config:
        return {}
    return {
        "notify_new_match": config.notify_new_match,
        "notify_response_sent": config.notify_response_sent,
        "notify_scrape_error": config.notify_scrape_error,
        "email_enabled": config.email_enabled,
        "telegram_enabled": config.telegram_enabled,
        "quiet_hours_enabled": config.quiet_hours_enabled,
        "quiet_start": config.quiet_start,
        "quiet_end": config.quiet_end,
        "daily_digest": config.daily_digest,
        "digest_time": config.digest_time,
    }


class NotificationUpdate(BaseModel):
    notify_new_match: Optional[bool] = None
    notify_response_sent: Optional[bool] = None
    notify_scrape_error: Optional[bool] = None
    email_enabled: Optional[bool] = None
    telegram_enabled: Optional[bool] = None
    quiet_hours_enabled: Optional[bool] = None
    quiet_start: Optional[str] = None
    quiet_end: Optional[str] = None
    daily_digest: Optional[bool] = None
    digest_time: Optional[str] = None


@app.put("/api/notifications")
async def update_notifications(
    update: NotificationUpdate,
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    result = await db.execute(
        select(NotificationConfig).where(NotificationConfig.id == 1)
    )
    config = result.scalar_one_or_none()
    if not config:
        config = NotificationConfig(id=1)
        db.add(config)
    for key, value in update.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(config, key, value)
    await db.commit()
    return {"ok": True}


# ─── History ─────────────────────────────────────────────────────────────────


@app.get("/api/history")
async def get_history(
    page: int = Query(1, ge=1),
    per_page: int = Query(50, ge=1, le=200),
    entry_type: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    query = select(HistoryEntry).order_by(desc(HistoryEntry.created_at))
    if entry_type:
        query = query.where(HistoryEntry.entry_type == entry_type)
    total = (
        await db.execute(
            select(func.count(HistoryEntry.id)).where(
                HistoryEntry.entry_type == entry_type if entry_type else True
            )
        )
    ).scalar() or 0
    query = query.offset((page - 1) * per_page).limit(per_page)
    result = await db.execute(query)
    entries = result.scalars().all()
    return {
        "entries": [
            {
                "id": e.id,
                "entry_type": e.entry_type,
                "source": e.source,
                "listing_id": e.listing_id,
                "listing_url": e.listing_url,
                "listing_title": e.listing_title,
                "message": e.message,
                "letter_used": e.letter_used,
                "success": e.success,
                "created_at": e.created_at.isoformat() if e.created_at else None,
            }
            for e in entries
        ],
        "total": total,
        "page": page,
        "per_page": per_page,
    }


@app.get("/api/history/export")
async def export_history(
    format: str = Query("json", regex="^(json|csv)$"),
    db: AsyncSession = Depends(get_db),
    auth: dict = Depends(verify_auth),
):
    result = await db.execute(
        select(HistoryEntry).order_by(desc(HistoryEntry.created_at))
    )
    entries = result.scalars().all()
    data = [
        {
            "id": e.id,
            "type": e.entry_type,
            "source": e.source,
            "listing_id": e.listing_id,
            "listing_title": e.listing_title,
            "message": e.message,
            "success": e.success,
            "created_at": e.created_at.isoformat() if e.created_at else None,
        }
        for e in entries
    ]
    if format == "csv":
        import csv
        import io

        output = io.StringIO()
        if data:
            writer = csv.DictWriter(output, fieldnames=data[0].keys())
            writer.writeheader()
            writer.writerows(data)
        return {"csv": output.getvalue()}
    return {"data": data}
