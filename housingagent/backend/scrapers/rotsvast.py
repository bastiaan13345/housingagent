from bs4 import BeautifulSoup
from backend.scrapers.base import BaseScraper, logger


class RotsvastScraper(BaseScraper):
    name = "Rotsvast Groningen"
    base_url = "https://www.rotsvast.nl/vestigingen/groningen/"

    async def scrape(self) -> list[dict]:
        listings = []
        html = await self._fetch(self.base_url)
        if not html:
            return listings
        soup = BeautifulSoup(html, "lxml")
        cards = soup.select(
            ".property-card, .listing, article, .woning, .aanbod-item, .result-item"
        )
        for card in cards:
            try:
                link = card.select_one("a")
                if not link:
                    continue
                href = link.get("href", "")
                if href and not href.startswith("http"):
                    href = "https://www.rotsvast.nl" + href
                title_el = card.select_one("h2, h3, .title, .woning-title")
                title = title_el.get_text(strip=True) if title_el else ""
                price_el = card.select_one(".price, [class*='price'], .huurprijs")
                price_text = price_el.get_text() if price_el else ""
                price = self.parse_price(price_text)
                if price <= 0:
                    continue
                location_el = card.select_one(".location, [class*='location'], .plaats")
                location = (
                    location_el.get_text(strip=True) if location_el else "Groningen"
                )
                size_el = card.select_one("[class*='size'], [class*='oppervlakte']")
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
