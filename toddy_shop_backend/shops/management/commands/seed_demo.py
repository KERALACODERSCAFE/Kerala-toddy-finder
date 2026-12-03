"""Load fictional demo shops for local development.

The shops, phone numbers and reviews are made up. Do not run against production.
"""

from datetime import time
from decimal import Decimal

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from reviews.models import Review
from reviews.services import refresh_shop_rating
from shops.models import Amenity, District, MenuItem, OpeningHours, Shop

ALL_WEEK = range(7)

DEMO_SHOPS = [
    {
        "slug": "kayalppuram-shaap",
        "name": "Kayalppuram Shaap",
        "tagline": "A heritage taproom tucked into Kottayam's backwaters",
        "district": "kottayam",
        "address": "Vaikom Road, Kottayam",
        "latitude": "9.591600",
        "longitude": "76.522200",
        "phone": "+91 00000 00001",
        "established_year": 1978,
        "amenities": [Amenity.PARKING, Amenity.WIFI, Amenity.AC_ROOM, Amenity.RESTROOMS, Amenity.UPI],
        "is_hygiene_verified": True,
        "hours": [(day, time(10), time(22)) for day in range(5)] + [(5, time(9), time(23)), (6, time(9), time(22))],
        "menu": [
            ("toddy", "Fresh sweet toddy", "Freshly tapped, mildly sweet, best before noon", 60),
            ("toddy", "Fermented toddy", "Classic afternoon toddy with a sharp kick", 80),
            ("seafood", "Karimeen pollichathu", "Pearl spot wrapped in banana leaf with Kerala masala", 320),
            ("seafood", "Fish curry", "Red fish curry cooked in an earthen pot", 180),
            ("meat", "Beef roast", "Slow-cooked beef with coconut slivers and curry leaves", 220),
            ("meat", "Duck roast", "Kerala-style duck in thick, spicy brown gravy", 280),
            ("sides", "Kappa", "Steamed tapioca served with chutney", 60),
        ],
        "reviews": [
            ("Demo Visitor 1", 5, "The karimeen pollichathu is excellent and the toddy is fresh."),
            ("Demo Visitor 2", 5, "Came with family. Clean, friendly and the fish curry is outstanding."),
            ("Demo Visitor 3", 4, "Authentic experience. Parking gets tight on weekends."),
        ],
    },
    {
        "slug": "kainakary-kallu-shaap",
        "name": "Kainakary Kallu Shaap",
        "tagline": "Backwater views and slow-cooked karimeen",
        "district": "alappuzha",
        "address": "Kainakary, Alappuzha",
        "latitude": "9.470000",
        "longitude": "76.380000",
        "phone": "+91 00000 00002",
        "established_year": 1985,
        "amenities": [Amenity.OUTDOOR_SEATING, Amenity.BACKWATER_VIEW, Amenity.UPI, Amenity.RESTROOMS],
        "is_hygiene_verified": False,
        "hours": [(day, time(10), time(21, 30)) for day in range(6)],
        "menu": [
            ("toddy", "Sweet toddy", "Morning tapped, mildly sweet", 60),
            ("toddy", "Fermented toddy", "Afternoon-strength toddy", 80),
            ("seafood", "Karimeen pollichathu", "The house speciality", 340),
            ("seafood", "Crab roast", "Mud crab in spicy masala", 380),
        ],
        "reviews": [
            ("Demo Visitor 4", 5, "Reached by boat. The crab roast alone is worth the trip."),
            ("Demo Visitor 5", 4, "Lovely view, food takes a while on busy evenings."),
        ],
    },
    {
        "slug": "puzhakkara-shaap",
        "name": "Puzhakkara Shaap",
        "tagline": "Riverside dining with the morning's freshest catch",
        "district": "ernakulam",
        "address": "Nettoor, Ernakulam",
        "latitude": "9.921000",
        "longitude": "76.311000",
        "phone": "+91 00000 00003",
        "established_year": 1992,
        "amenities": [Amenity.PARKING, Amenity.OUTDOOR_SEATING, Amenity.UPI],
        "is_hygiene_verified": True,
        "hours": [(day, time(11), time(21)) for day in range(1, 7)],
        "menu": [
            ("toddy", "Sweet toddy", "River-cooled, freshly tapped", 60),
            ("seafood", "River fish curry", "Daily catch from the Periyar", 160),
            ("seafood", "Prawns roast", "Dry-roasted Kerala prawns", 260),
        ],
        "reviews": [
            ("Demo Visitor 6", 5, "Fresh fish every time. Closed Mondays, plan accordingly."),
        ],
    },
    {
        "slug": "pazhaya-kavala-shaap",
        "name": "Pazhaya Kavala Shaap",
        "tagline": "Four decades of unbroken toddy tradition",
        "district": "kottayam",
        "address": "Kiliroor, Kottayam",
        "latitude": "9.620000",
        "longitude": "76.480000",
        "phone": "+91 00000 00004",
        "established_year": 1971,
        "amenities": [Amenity.OUTDOOR_SEATING, Amenity.RESTROOMS],
        "is_hygiene_verified": False,
        "hours": [(day, time(10), time(21)) for day in ALL_WEEK],
        "menu": [
            ("toddy", "Traditional toddy", "Old-school earthen pot toddy", 50),
            ("other", "Kappa and meen curry", "Tapioca with spicy fish curry", 120),
            ("meat", "Beef fry", "Dry-fried beef with coconut slivers", 180),
        ],
        "reviews": [
            ("Demo Visitor 7", 4, "No frills, cash preferred, but the beef fry is superb."),
        ],
    },
]


class Command(BaseCommand):
    help = "Create fictional demo shops, menus, hours and approved reviews for local development."

    def add_arguments(self, parser):
        parser.add_argument("--force", action="store_true", help="Allow running when DEBUG is False.")

    @transaction.atomic
    def handle(self, *args, force=False, **options):
        if not settings.DEBUG and not force:
            raise CommandError("Refusing to seed demo data with DEBUG=False. Pass --force to override.")

        for data in DEMO_SHOPS:
            data = dict(data)
            hours = data.pop("hours")
            menu = data.pop("menu")
            reviews = data.pop("reviews")
            data["district"] = District.objects.get(slug=data["district"])
            data["latitude"] = Decimal(data["latitude"])
            data["longitude"] = Decimal(data["longitude"])
            data["amenities"] = [str(a) for a in data["amenities"]]

            shop, _ = Shop.objects.update_or_create(slug=data.pop("slug"), defaults={**data, "is_published": True})

            shop.opening_hours.all().delete()
            OpeningHours.objects.bulk_create(
                OpeningHours(shop=shop, weekday=day, opens_at=opens, closes_at=closes) for day, opens, closes in hours
            )

            shop.menu_items.all().delete()
            MenuItem.objects.bulk_create(
                MenuItem(shop=shop, category=cat, name=name, description=desc, price=price, sort_order=i)
                for i, (cat, name, desc, price) in enumerate(menu)
            )

            shop.reviews.all().delete()
            Review.objects.bulk_create(
                Review(shop=shop, reviewer_name=who, rating=rating, body=body, status=Review.Status.APPROVED)
                for who, rating, body in reviews
            )
            refresh_shop_rating(shop.id)

        self.stdout.write(self.style.SUCCESS(f"Seeded {len(DEMO_SHOPS)} demo shops."))
