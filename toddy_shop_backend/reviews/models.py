from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from shops.models import Shop


class Review(models.Model):
    """Anonymous visitor review. Hidden until a staff member approves it."""

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"

    shop = models.ForeignKey(Shop, on_delete=models.CASCADE, related_name="reviews")
    reviewer_name = models.CharField(max_length=80)
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    body = models.TextField(max_length=2000)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "reviews"
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["shop", "status"])]
        constraints = [
            models.CheckConstraint(condition=models.Q(rating__gte=1, rating__lte=5), name="rating_between_1_and_5"),
        ]

    def __str__(self):
        return f"{self.reviewer_name} on {self.shop} ({self.rating}/5)"
