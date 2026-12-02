from decimal import Decimal

from reviews.models import Review
from reviews.services import refresh_shop_rating, set_review_status


def make_review(shop, rating, status=Review.Status.PENDING):
    return Review.objects.create(shop=shop, reviewer_name="Visitor", rating=rating, body="Good", status=status)


def test_only_approved_reviews_count_towards_rating(shop):
    make_review(shop, 5, Review.Status.APPROVED)
    make_review(shop, 4, Review.Status.APPROVED)
    make_review(shop, 1, Review.Status.PENDING)
    make_review(shop, 1, Review.Status.REJECTED)

    refresh_shop_rating(shop.id)
    shop.refresh_from_db()

    assert shop.review_count == 2
    assert shop.rating_avg == Decimal("4.50")


def test_set_review_status_refreshes_rating(shop):
    make_review(shop, 3)
    make_review(shop, 4)

    updated = set_review_status(Review.objects.filter(shop=shop), Review.Status.APPROVED)
    shop.refresh_from_db()

    assert updated == 2
    assert shop.review_count == 2
    assert shop.rating_avg == Decimal("3.50")


def test_rejecting_all_reviews_resets_rating(shop):
    make_review(shop, 5, Review.Status.APPROVED)
    refresh_shop_rating(shop.id)

    set_review_status(Review.objects.filter(shop=shop), Review.Status.REJECTED)
    shop.refresh_from_db()

    assert shop.review_count == 0
    assert shop.rating_avg == Decimal("0")
