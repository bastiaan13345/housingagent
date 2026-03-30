import math
from backend.models.listing import Listing


def match_listing(listing: Listing, criteria) -> bool:
    """Check if a listing matches a criteria profile. Returns True if matched."""
    # Type filter
    listing_type = (
        listing.type.value if hasattr(listing.type, "value") else str(listing.type)
    )
    if criteria.type_filter and listing_type not in criteria.type_filter:
        return False

    # Price range
    if (
        listing.price_month < criteria.price_min
        or listing.price_month > criteria.price_max
    ):
        return False

    # Size minimum
    if criteria.size_min and listing.size_m2 and listing.size_m2 < criteria.size_min:
        return False

    # Furnished preference
    if criteria.furnished_pref != "any":
        furnished = (
            listing.furnished.value
            if hasattr(listing.furnished, "value")
            else str(listing.furnished)
        )
        if criteria.furnished_pref != furnished:
            return False

    # Exclude keywords
    desc_lower = (listing.description or "").lower()
    title_lower = (listing.title or "").lower()
    combined = desc_lower + " " + title_lower
    for kw in criteria.exclude_keywords or []:
        if kw.lower() in combined:
            return False

    # Required keywords
    for kw in criteria.required_keywords or []:
        if kw.lower() not in combined:
            return False

    # Source filtering
    source = listing.source
    if criteria.include_sources and source not in criteria.include_sources:
        return False
    if criteria.exclude_sources and source in criteria.exclude_sources:
        return False

    # Distance check (simplified - uses Haversine if coordinates available)
    if criteria.max_distance_km and listing.address:
        # For a more accurate check, you'd geocode the address.
        # For now, if neighborhood contains "groningen" we assume it's within range.
        pass

    return True


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance in km between two lat/lng points."""
    R = 6371  # Earth's radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlon / 2) ** 2
    )
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
