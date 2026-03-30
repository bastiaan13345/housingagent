from bs4 import BeautifulSoup
from backend.scrapers.base import BaseScraper, logger


class FundaScraper(BaseScraper):
    name = "Funda"
    base_url = "https://www.funda.nl/huur/groningen"
    # Funda often needs JS rendering, but we try HTML first

    async def scrape(self) -> list[dict]:
        listings = []
        for page in range(1, 4):
            url = f"{self.base_url}/p{page}/" if page > 1 else self.base_url
            html = await self._fetch(url)
            if not html:
                break
            soup = BeautifulSoup(html, "lxml")
            cards = soup.select(
                "[data-test-id='search-result-item'], .search-result, .listing-search-item"
            )
            if not cards:
                # Funda might require JS - try alternative selectors
                cards = soup.select(
                    "div[class*='search-result'], article[class*='listing']"
                )
            if not cards:
                break
            for card in cards:
                try:
                    link = card.select_one("a[href*='/huur/']")
                    if not link:
                        link = card.select_one("a")
                    if not link:
                        continue
                    href = link.get("href", "")
                    if href and not href.startswith("http"):
                        href = "https://www.funda.nl" + href
                    title_el = card.select_one("h2, .search-result__header-title")
                    title = (
                        title_el.get_text(strip=True)
                        if title_el
                        else link.get_text(strip=True)
                    )
                    price_el = card.select_one(
                        "[data-test-id='price-sale'], .search-result__header-price"
                    )
                    price = self.parse_price(price_el.get_text() if price_el else "")
                    if price <= 0:
                        continue
                    size_el = card.select_one(
                        "[class*='surface'], [class*='kenmerken']"
                    )
                    size_text = size_el.get_text() if size_el else ""
                    size = self.parse_size(size_text)
                    location_el = card.select_one(
                        "[class*='location'], .search-result__header-subtitle"
                    )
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
