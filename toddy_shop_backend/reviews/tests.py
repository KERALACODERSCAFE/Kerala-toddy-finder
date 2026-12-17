from decimal import Decimal

import pytest
from django.core.cache import cache
from rest_framework.test import APIClient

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


@pytest.fixture
def api():
    cache.clear()
    return APIClient()


def test_review_list_shows_only_approved(api, shop):
    make_review(shop, 5, Review.Status.APPROVED)
    make_review(shop, 1, Review.Status.PENDING)
    make_review(shop, 1, Review.Status.REJECTED)

    res = api.get("/api/v1/shops/mullapanthal/reviews/")

    assert res.status_code == 200
    assert [r["rating"] for r in res.data["results"]] == [5]


def test_submitted_review_is_pending_and_not_counted(api, shop):
    payload = {"reviewer_name": "Asha", "rating": 5, "body": "Lovely place", "status": "approved"}

    res = api.post("/api/v1/shops/mullapanthal/reviews/", payload, format="json")

    assert res.status_code == 201
    assert res.data["status"] == "pending"
    assert api.get("/api/v1/shops/mullapanthal/reviews/").data["count"] == 0
    shop.refresh_from_db()
    assert shop.review_count == 0


@pytest.mark.parametrize("rating", [0, 6])
def test_review_rating_must_be_1_to_5(api, shop, rating):
    res = api.post("/api/v1/shops/mullapanthal/reviews/", {"reviewer_name": "A", "rating": rating, "body": "x"})

    assert res.status_code == 400
    assert "rating" in res.data


def test_review_on_unpublished_shop_is_404(api, shop):
    shop.is_published = False
    shop.save()

    res = api.post("/api/v1/shops/mullapanthal/reviews/", {"reviewer_name": "A", "rating": 4, "body": "x"})

    assert res.status_code == 404


def test_review_submission_is_rate_limited(api, shop):
    payload = {"reviewer_name": "A", "rating": 4, "body": "x"}
    for _ in range(5):
        assert api.post("/api/v1/shops/mullapanthal/reviews/", payload).status_code == 201

    assert api.post("/api/v1/shops/mullapanthal/reviews/", payload).status_code == 429
    assert api.get("/api/v1/shops/mullapanthal/reviews/").status_code == 200
