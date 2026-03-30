import hashlib
import asyncio
import logging
from abc import ABC, abstractmethod
from datetime import datetime, date
from typing import Optional

import httpx
from bs4 import BeautifulSoup
from fake_useragent import UserAgent

from backend.models.listing import Listing, ListingType, FurnishedStatus

logger = logging.getLogger(__name__)

ua = UserAgent(fallback="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")


class BaseScraper(ABC):
    """Abstract base class for all housing scrapers."""

    name: str = "unknown"
    base_url: str = ""

    def __init__(self, min_delay: int = 3):
        self.min_delay = min_delay
        self._last_request_time = 0

    async def _rate_limit(self):
        """Enforce minimum delay between requests."""
        now = asyncio.get_event_loop().time()
        elapsed = now - self._last_request_time
        if elapsed < self.min_delay:
            await asyncio.sleep(self.min_delay - elapsed)
        self._last_request_time = asyncio.get_event_loop().time()

    async def _fetch(self, url: str, **kwargs) -> Optional[str]:
        """Fetch a URL with rate limiting and user-agent rotation."""
        await self._rate_limit()
        headers = {
            "User-Agent": ua.random,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "nl-NL,nl;q=0.9,en;q=0.8",
            **kwargs.get("headers", {}),
        }
        try:
            async with httpx.AsyncClient(timeout=30, follow_redirects=True) as client:
                resp = await client.get(
                    url,
                    headers=headers,
                    **{k: v for k, v in kwargs.items() if k != "headers"},
                )
                resp.raise_for_status()
                return resp.text
        except Exception as e:
            logger.error(f"[{self.name}] Error fetching {url}: {e}")
            return None

    def _make_id(self, url: str) -> str:
        return hashlib.sha256(url.encode()).hexdigest()[:16]

    def _make_listing(self, **kwargs) -> dict:
        """Create a normalized listing dict."""
        return {
            "id": self._make_id(kwargs.get("url", "")),
            "source": self.name,
            "title": kwargs.get("title", ""),
            "url": kwargs.get("url", ""),
            "address": kwargs.get("address", ""),
            "neighborhood": kwargs.get("neighborhood", ""),
            "city": "Groningen",
            "type": kwargs.get("type", ListingType.studio),
            "price_month": kwargs.get("price_month", 0),
            "utilities_included": kwargs.get("utilities_included", False),
            "size_m2": kwargs.get("size_m2"),
            "rooms": kwargs.get("rooms"),
            "furnished": kwargs.get("furnished", FurnishedStatus.unfurnished),
            "available_from": kwargs.get("available_from"),
            "images": kwargs.get("images", []),
            "description": kwargs.get("description", ""),
            "contact_email": kwargs.get("contact_email"),
            "contact_phone": kwargs.get("contact_phone"),
            "contact_form_url": kwargs.get("contact_form_url"),
            "scraped_at": datetime.utcnow(),
            "status": "new",
            "matched_criteria": False,
            "auto_responded": False,
            "response_sent_at": None,
            "notes": "",
        }

    def parse_price(self, text: str) -> float:
        """Parse a price string like '€ 1.200 p/m' into a float."""
        import re

        cleaned = re.sub(r"[^\d,.]", "", text.replace(".", "").replace(",", "."))
        try:
            return float(cleaned)
        except ValueError:
            return 0

    def parse_size(self, text: str) -> Optional[float]:
        """Parse size like '45 m²' into a float."""
        import re

        match = re.search(r"(\d+(?:[.,]\d+)?)\s*m", text)
        if match:
            return float(match.group(1).replace(",", "."))
        return None

    def parse_rooms(self, text: str) -> Optional[int]:
        """Parse room count from text."""
        import re

        match = re.search(r"(\d+)\s*(?:kamer|room|slaapkamer)", text.lower())
        if match:
            return int(match.group(1))
        return None

    def parse_furnished(self, text: str) -> FurnishedStatus:
        """Determine furnished status from text."""
        lower = text.lower()
        if any(w in lower for w in ["gemeubileerd", "furnished", "gestoffeerd"]):
            if "gemeubileerd" in lower or "furnished" in lower:
                return FurnishedStatus.furnished
            return FurnishedStatus.upholstered
        return FurnishedStatus.unfurnished

    def parse_listing_type(self, text: str) -> ListingType:
        """Determine listing type from text."""
        lower = text.lower()
        if any(w in lower for w in ["studio", "studio-appartement"]):
            return ListingType.studio
        if any(w in lower for w in ["appartement", "apartment", "flat"]):
            return ListingType.apartment
        if any(w in lower for w in ["kamer", "room"]):
            return ListingType.room
        if any(w in lower for w in ["huis", "house", "woning", "eengezinswoning"]):
            return ListingType.house
        return ListingType.studio

    @abstractmethod
    async def scrape(self) -> list[dict]:
        """Scrape listings and return a list of normalized dicts."""
        ...

    async def login(self, credentials: dict) -> bool:
        """Login to site if required. Override in subclass."""
        return True

    async def submit_response(self, listing: dict, letter: str) -> bool:
        """Submit a response/motivation letter. Override in subclass."""
        return False
