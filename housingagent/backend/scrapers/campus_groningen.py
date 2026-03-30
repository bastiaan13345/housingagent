from bs4 import BeautifulSoup
from backend.scrapers.base import BaseScraper, logger


class CampusGroningenScraper(BaseScraper):
    name = "Campus Groningen"
    base_url = "https://www.campusgroningen.com/huren-groningen/studio-huren-groningen"

    async def scrape(self) -> list[dict]:
        listings = []
        html = await self._fetch(self.base_url)
        if not html:
            return listings
        soup = BeautifulSoup(html, "lxml")
        cards = soup.select(
            ".property-card, .listing, article, .woning, .aanbod, .studio-item"
        )
        for card in cards:
            try:
                link = card.select_one("a")
                if not link:
                    continue
                href = link.get("href", "")
                if href and not href.startswith("http"):
                    href = "https://www.campusgroningen.com" + href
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
