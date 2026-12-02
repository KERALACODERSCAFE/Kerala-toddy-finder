from decimal import Decimal

from django.db import transaction
from django.db.models import Avg, Count

from shops.models import Shop

from .models import Review


def refresh_shop_rating(shop_id):
    """Recompute a shop's cached rating from its approved reviews.

    This is the only code path that writes Shop.rating_avg / review_count,
    so it can later move to a background task without touching callers.
    """
    stats = Review.objects.filter(shop_id=shop_id, status=Review.Status.APPROVED).aggregate(
        avg=Avg("rating"), count=Count("id")
    )
    avg = Decimal(stats["avg"] or 0).quantize(Decimal("0.01"))
    Shop.objects.filter(pk=shop_id).update(rating_avg=avg, review_count=stats["count"])


@transaction.atomic
def set_review_status(queryset, status):
    """Bulk-change review status and refresh every affected shop."""
    shop_ids = set(queryset.values_list("shop_id", flat=True))
    updated = queryset.update(status=status)
    for shop_id in shop_ids:
        refresh_shop_rating(shop_id)
    return updated
