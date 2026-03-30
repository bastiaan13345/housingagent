from bs4 import BeautifulSoup
from backend.scrapers.base import BaseScraper, logger


class RentNlScraper(BaseScraper):
    name = "Rent.nl"
    base_url = "https://www.rent.nl/en/studio/groningen/"

    async def scrape(self) -> list[dict]:
        listings = []
        for page in range(1, 3):
            url = f"{self.base_url}?page={page}" if page > 1 else self.base_url
            html = await self._fetch(url)
            if not html:
                break
            soup = BeautifulSoup(html, "lxml")
            cards = soup.select(".property-card, .listing, article, .result-item")
            if not cards:
                break
            for card in cards:
                try:
                    link = card.select_one("a")
                    if not link:
                        continue
                    href = link.get("href", "")
                    if href and not href.startswith("http"):
                        href = "https://www.rent.nl" + href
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
                    listings.append(
                        self._make_listing(
                            url=href,
                            title=title,
                            address=location,
                            neighborhood=location,
                            price_month=price,
                        )
                    )
                except Exception as e:
                    logger.warning(f"[{self.name}] Parse error: {e}")
                    continue
        return listings
