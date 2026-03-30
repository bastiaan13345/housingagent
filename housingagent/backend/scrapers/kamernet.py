import json
import os
from bs4 import BeautifulSoup
from backend.scrapers.base import BaseScraper, logger


class KamernetScraper(BaseScraper):
    name = "Kamernet"
    base_url = "https://kamernet.nl/en/for-rent/studio-groningen"

    def __init__(self, min_delay: int = 5):
        super().__init__(min_delay)
        self._cookies = None

    async def login(self, credentials: dict) -> bool:
        """Login to Kamernet and store session cookies."""
        try:
            import httpx

            async with httpx.AsyncClient(timeout=30, follow_redirects=True) as client:
                # Get login page for CSRF token
                resp = await client.get(
                    "https://kamernet.nl/en/login",
                    headers={"User-Agent": "Mozilla/5.0"},
                )
                soup = BeautifulSoup(resp.text, "lxml")
                token_el = soup.select_one("input[name='_token']")
                token = token_el.get("value", "") if token_el else ""

                # Post login
                login_data = {
                    "email": credentials.get("username", ""),
                    "password": credentials.get("password", ""),
                    "_token": token,
                }
                resp = await client.post(
                    "https://kamernet.nl/en/login",
                    data=login_data,
                    headers={"User-Agent": "Mozilla/5.0"},
                )
                self._cookies = dict(resp.cookies)
                # Save cookies
                cookie_path = os.path.join(
                    os.path.dirname(__file__),
                    "..",
                    "..",
                    "data",
                    ".kamernet_cookies.json",
                )
                os.makedirs(os.path.dirname(cookie_path), exist_ok=True)
                with open(cookie_path, "w") as f:
                    json.dump(self._cookies, f)
                return resp.status_code == 200
        except Exception as e:
            logger.error(f"[{self.name}] Login failed: {e}")
            return False

    async def scrape(self) -> list[dict]:
        listings = []
        # Try to load saved cookies
        cookie_path = os.path.join(
            os.path.dirname(__file__), "..", "..", "data", ".kamernet_cookies.json"
        )
        if os.path.exists(cookie_path) and not self._cookies:
            with open(cookie_path) as f:
                self._cookies = json.load(f)

        for page in range(1, 3):
            url = f"{self.base_url}?page={page}" if page > 1 else self.base_url
            html = await self._fetch(url)
            if not html:
                break
            soup = BeautifulSoup(html, "lxml")
            cards = soup.select(
                ".property-card, .listing, article, .search-result, .result-item"
            )
            if not cards:
                break
            for card in cards:
                try:
                    link = card.select_one("a")
                    if not link:
                        continue
                    href = link.get("href", "")
                    if href and not href.startswith("http"):
                        href = "https://kamernet.nl" + href
                    title_el = card.select_one("h2, h3, .title")
                    title = title_el.get_text(strip=True) if title_el else ""
                    price_el = card.select_one(".price, [class*='price']")
                    price_text = price_el.get_text() if price_el else ""
                    price = self.parse_price(price_text)
                    if price <= 0:
                        continue
                    location_el = card.select_one(".location, [class*='location']")
                    location = (
                        location_el.get_text(strip=True) if location_el else "Groningen"
                    )
                    size_el = card.select_one("[class*='size'], [class*='surface']")
                    size = self.parse_size(size_el.get_text() if size_el else "")
                    listings.append(
                        self._make_listing(
                            url=href,
                            title=title,
                            address=location,
                            neighborhood=location,
                            price_month=price,
                            size_m2=size,
                        )
                    )
                except Exception as e:
                    logger.warning(f"[{self.name}] Parse error: {e}")
                    continue
        return listings

    async def submit_response(self, listing: dict, letter: str) -> bool:
        """Submit a response via Kamernet platform message."""
        if not self._cookies:
            logger.error(f"[{self.name}] Not logged in, cannot submit response")
            return False
        try:
            import httpx

            async with httpx.AsyncClient(timeout=30, follow_redirects=True) as client:
                resp = await client.post(
                    "https://kamernet.nl/en/message/send",
                    json={"listing_url": listing.get("url"), "message": letter},
                    cookies=self._cookies,
                    headers={
                        "User-Agent": "Mozilla/5.0",
                        "Content-Type": "application/json",
                    },
                )
                return resp.status_code == 200
        except Exception as e:
            logger.error(f"[{self.name}] Response failed: {e}")
            return False
