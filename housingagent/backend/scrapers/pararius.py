from bs4 import BeautifulSoup
from backend.scrapers.base import BaseScraper, logger


class ParariusScraper(BaseScraper):
    name = "Pararius"
    base_url = "https://www.pararius.com/apartments/groningen"

    async def scrape(self) -> list[dict]:
        listings = []
        for page in range(1, 4):
            url = f"{self.base_url}/page-{page}" if page > 1 else self.base_url
            html = await self._fetch(url)
            if not html:
                break
            soup = BeautifulSoup(html, "lxml")
            cards = soup.select("li.search-list__item--listing")
            if not cards:
                break
            for card in cards:
                try:
                    link = card.select_one("a.listing-search-item__link--title")
                    if not link:
                        continue
                    href = link.get("href", "")
                    if href and not href.startswith("http"):
                        href = "https://www.pararius.com" + href
                    title = (link.get_text(strip=True) or "").strip()
                    price_el = card.select_one(".listing-search-item__price")
                    price = self.parse_price(price_el.get_text() if price_el else "")
                    if price <= 0:
                        continue
                    size_el = card.select_one(
                        ".illustrated-features__item--surface-area"
                    )
                    size = self.parse_size(size_el.get_text() if size_el else "")
                    rooms_el = card.select_one(
                        ".illustrated-features__item--number-of-rooms"
                    )
                    rooms = self.parse_rooms(rooms_el.get_text() if rooms_el else "")
                    location_el = card.select_one(".listing-search-item__sub-title")
                    location = location_el.get_text(strip=True) if location_el else ""
                    furnished_el = card.select_one(
                        ".illustrated-features__item--interior"
                    )
                    furnished_text = furnished_el.get_text() if furnished_el else ""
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
                            rooms=rooms,
                            furnished=self.parse_furnished(furnished_text),
                            type=self.parse_listing_type(title),
                        )
                    )
                except Exception as e:
                    logger.warning(f"[{self.name}] Parse error: {e}")
                    continue
        return listings
