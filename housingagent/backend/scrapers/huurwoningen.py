from bs4 import BeautifulSoup
from backend.scrapers.base import BaseScraper, logger


class HuurwoningenScraper(BaseScraper):
    name = "Huurwoningen"
    base_url = "https://www.huurwoningen.nl/in/groningen/"

    async def scrape(self) -> list[dict]:
        listings = []
        for page in range(1, 4):
            url = f"{self.base_url}?page={page}" if page > 1 else self.base_url
            html = await self._fetch(url)
            if not html:
                break
            soup = BeautifulSoup(html, "lxml")
            cards = soup.select(".search-list__item, .js-object, .object-list__item")
            if not cards:
                break
            for card in cards:
                try:
                    link = card.select_one("a.object-list__item-title, a")
                    if not link:
                        continue
                    href = link.get("href", "")
                    if href and not href.startswith("http"):
                        href = "https://www.huurwoningen.nl" + href
                    title = link.get_text(strip=True)
                    price_el = card.select_one(".object-list__price, .price")
                    price_text = price_el.get_text() if price_el else ""
                    price = self.parse_price(price_text)
                    if price <= 0:
                        continue
                    size_el = card.select_one(".object-list__surface, .surface")
                    size = self.parse_size(size_el.get_text() if size_el else "")
                    location_el = card.select_one(".object-list__location, .location")
                    location = location_el.get_text(strip=True) if location_el else ""
                    listings.append(
                        self._make_listing(
                            url=href,
                            title=title,
                            address=location,
                            neighborhood=location.split(",")[0].strip()
                            if "," in location
                            else location,
                            price_month=price,
                            size_m2=size,
                            type=self.parse_listing_type(title),
                        )
                    )
                except Exception as e:
                    logger.warning(f"[{self.name}] Parse error: {e}")
                    continue
        return listings
