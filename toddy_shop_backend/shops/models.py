from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone


class District(models.Model):
    """One of Kerala's 14 districts. Rows are created by a data migration."""

    name = models.CharField(max_length=50, unique=True)
    slug = models.SlugField(max_length=50, unique=True)

    class Meta:
        db_table = "districts"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Amenity(models.TextChoices):
    """Fixed amenity codes. Stored as a JSON list on Shop."""

    PARKING = "parking", "Parking"
    WIFI = "wifi", "Free Wi-Fi"
    AC_ROOM = "ac_room", "AC room"
    OUTDOOR_SEATING = "outdoor_seating", "Open-air seating"
    FAMILY_ROOM = "family_room", "Family room"
    RESTROOMS = "restrooms", "Clean restrooms"
    UPI = "upi", "UPI accepted"
    CARD = "card", "Cards accepted"
    BACKWATER_VIEW = "backwater_view", "Backwater view"


def validate_amenities(value):
    if not isinstance(value, list):
        raise ValidationError("Amenities must be a list of codes.")
    unknown = set(value) - set(Amenity.values)
    if unknown:
        raise ValidationError(f"Unknown amenities: {', '.join(sorted(unknown))}")


class Shop(models.Model):
    slug = models.SlugField(max_length=120, unique=True, help_text="Used in the shop's URL.")
    name = models.CharField(max_length=120)
    tagline = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)

    district = models.ForeignKey(District, on_delete=models.PROTECT, related_name="shops")
    address = models.CharField(max_length=255)
    latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
        validators=[MinValueValidator(-90), MaxValueValidator(90)],
    )
    longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
        validators=[MinValueValidator(-180), MaxValueValidator(180)],
    )
    phone = models.CharField(max_length=20, blank=True)
    established_year = models.PositiveSmallIntegerField(null=True, blank=True)

    amenities = models.JSONField(default=list, blank=True, validators=[validate_amenities])
    is_hygiene_verified = models.BooleanField(default=False)
    is_published = models.BooleanField(default=False, help_text="Only published shops appear on the site.")

    # Cached from approved reviews; maintained by reviews.services.
    rating_avg = models.DecimalField(max_digits=3, decimal_places=2, default=0, editable=False)
    review_count = models.PositiveIntegerField(default=0, editable=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "shops"
        ordering = ["name"]
        indexes = [models.Index(fields=["is_published", "district"])]

    def __str__(self):
        return self.name

    def is_open_at(self, moment):
        """Whether the shop is open at a timezone-aware datetime.

        Iterates opening_hours in Python so a prefetched queryset is reused.
        """
        local = timezone.localtime(moment)
        now = local.time()
        return any(
            window.weekday == local.weekday() and window.opens_at <= now < window.closes_at
            for window in self.opening_hours.all()
        )


class MenuItem(models.Model):
    class Category(models.TextChoices):
        TODDY = "toddy", "Toddy"
        SEAFOOD = "seafood", "Seafood"
        MEAT = "meat", "Meat"
        SIDES = "sides", "Sides"
        OTHER = "other", "Other"

    shop = models.ForeignKey(Shop, on_delete=models.CASCADE, related_name="menu_items")
    category = models.CharField(max_length=20, choices=Category.choices, default=Category.OTHER)
    name = models.CharField(max_length=120)
    description = models.CharField(max_length=255, blank=True)
    price = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, help_text="In rupees.")
    is_available = models.BooleanField(default=True)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        db_table = "menu_items"
        ordering = ["category", "sort_order", "name"]

    def __str__(self):
        return f"{self.name} ({self.shop})"


def shop_photo_path(instance, filename):
    return f"shops/{instance.shop.slug}/{filename}"


class ShopPhoto(models.Model):
    shop = models.ForeignKey(Shop, on_delete=models.CASCADE, related_name="photos")
    image = models.ImageField(upload_to=shop_photo_path)
    alt_text = models.CharField(max_length=200, blank=True)
    is_cover = models.BooleanField(default=False, help_text="Shown on shop cards. One per shop.")
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        db_table = "shop_photos"
        ordering = ["-is_cover", "sort_order", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["shop"],
                condition=models.Q(is_cover=True),
                name="one_cover_photo_per_shop",
            ),
        ]

    def __str__(self):
        return f"Photo of {self.shop}"

    def save(self, *args, **kwargs):
        if self.is_cover:
            ShopPhoto.objects.filter(shop_id=self.shop_id, is_cover=True).exclude(pk=self.pk).update(is_cover=False)
        super().save(*args, **kwargs)


class OpeningHours(models.Model):
    """One opening window on one weekday. No rows for a day means closed."""

    class Weekday(models.IntegerChoices):
        MONDAY = 0, "Monday"
        TUESDAY = 1, "Tuesday"
        WEDNESDAY = 2, "Wednesday"
        THURSDAY = 3, "Thursday"
        FRIDAY = 4, "Friday"
        SATURDAY = 5, "Saturday"
        SUNDAY = 6, "Sunday"

    shop = models.ForeignKey(Shop, on_delete=models.CASCADE, related_name="opening_hours")
    weekday = models.PositiveSmallIntegerField(choices=Weekday.choices)
    opens_at = models.TimeField()
    closes_at = models.TimeField()

    class Meta:
        db_table = "opening_hours"
        verbose_name_plural = "opening hours"
        ordering = ["weekday", "opens_at"]
        constraints = [
            models.UniqueConstraint(fields=["shop", "weekday", "opens_at"], name="unique_opening_window"),
            models.CheckConstraint(condition=models.Q(closes_at__gt=models.F("opens_at")), name="closes_after_opens"),
        ]

    def __str__(self):
        return f"{self.get_weekday_display()} {self.opens_at:%H:%M}–{self.closes_at:%H:%M}"

    def clean(self):
        if self.opens_at and self.closes_at and self.closes_at <= self.opens_at:
            raise ValidationError({"closes_at": "Closing time must be after opening time."})
