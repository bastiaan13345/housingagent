from backend.scrapers.base import BaseScraper
from backend.scrapers.pararius import ParariusScraper
from backend.scrapers.huurwoningen import HuurwoningenScraper
from backend.scrapers.funda import FundaScraper
from backend.scrapers.renthunter import RentHunterScraper
from backend.scrapers.directwonen import DirectWonenScraper
from backend.scrapers.stekkies import StekkiesScraper
from backend.scrapers.rentbird import RentbirdScraper
from backend.scrapers.wonen123 import Wonen123Scraper
from backend.scrapers.housingmatchers import HousingMatchersScraper
from backend.scrapers.kamer_nl import KamerNlScraper
from backend.scrapers.gruno_verhuur import GrunoVerhuurScraper
from backend.scrapers.dc_wonen import DCWonenScraper
from backend.scrapers.rotsvast import RotsvastScraper
from backend.scrapers.dvw_vastgoed import DVWVastgoedScraper
from backend.scrapers.verhuurmakelaars import VerhuurmakelaarsScraper
from backend.scrapers.campus_groningen import CampusGroningenScraper
from backend.scrapers.solide_verhuur import SolideVerhuurScraper
from backend.scrapers.studiogroningen import StudioGroningenScraper
from backend.scrapers.vandermeulen import VanDerMeulenScraper
from backend.scrapers.nijestee import NijesteeScraper
from backend.scrapers.lefier import LefierScraper
from backend.scrapers.de_huismeesters import DeHuismeestersScraper
from backend.scrapers.kamernet import KamernetScraper
from backend.scrapers.rent_nl import RentNlScraper
from backend.scrapers.ssh import SSHScraper

SCRAPERS = {
    "Pararius": ParariusScraper,
    "Huurwoningen": HuurwoningenScraper,
    "Funda": FundaScraper,
    "RentHunter": RentHunterScraper,
    "DirectWonen": DirectWonenScraper,
    "Stekkies": StekkiesScraper,
    "Rentbird": RentbirdScraper,
    "123Wonen": Wonen123Scraper,
    "HousingMatchers": HousingMatchersScraper,
    "Kamer.nl": KamerNlScraper,
    "Gruno Verhuur": GrunoVerhuurScraper,
    "DC Wonen": DCWonenScraper,
    "Rotsvast Groningen": RotsvastScraper,
    "DVW Vastgoed": DVWVastgoedScraper,
    "Verhuurmakelaars Groningen": VerhuurmakelaarsScraper,
    "Campus Groningen": CampusGroningenScraper,
    "Solide Verhuur": SolideVerhuurScraper,
    "StudioGroningen": StudioGroningenScraper,
    "Van der Meulen Makelaars": VanDerMeulenScraper,
    "Nijestee": NijesteeScraper,
    "Lefier": LefierScraper,
    "De Huismeesters": DeHuismeestersScraper,
    "Kamernet": KamernetScraper,
    "Rent.nl": RentNlScraper,
    "SSH": SSHScraper,
}
