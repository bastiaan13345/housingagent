from bs4 import BeautifulSoup
from backend.scrapers.base import BaseScraper, logger


class DirectWonenScraper(BaseScraper):
    name = "DirectWonen"
    base_url = "https://directwonen.nl/en/studio-for-rent/groningen"

    async def scrape(self) -> list[dict]:
        listings = []
        for page in range(1, 4):
            url = f"{self.base_url}?page={page}" if page > 1 else self.base_url
            html = await self._fetch(url)
            if not html:
                break
            soup = BeautifulSoup(html, "lxml")
            cards = soup.select(
                ".property-card, .listing-item, article, .search-result"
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
                        href = "https://directwonen.nl" + href
                    title_el = card.select_one("h2, h3, .title")
                    title = title_el.get_text(strip=True) if title_el else ""
                    price_el = card.select_one(".price, [class*='price']")
                    price_text = price_el.get_text() if price_el else ""
                    price = self.parse_price(price_text)
                    if price <= 0:
                        continue
                    size_el = card.select_one("[class*='size'], [class*='surface']")
                    size = self.parse_size(size_el.get_text() if size_el else "")
                    location_el = card.select_one(".location, [class*='location']")
                    location = location_el.get_text(strip=True) if location_el else ""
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
