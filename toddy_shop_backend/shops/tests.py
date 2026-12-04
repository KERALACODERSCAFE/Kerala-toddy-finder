import pytest
from rest_framework.test import APIClient

from shops.models import Shop


@pytest.fixture
def api():
    return APIClient()


def test_districts_lists_all_14_with_published_shop_counts(api, shop, district):
    Shop.objects.create(slug="hidden", name="Hidden", district=district, address="x", is_published=False)

    res = api.get("/api/v1/districts/")

    assert res.status_code == 200
    assert len(res.data) == 14
    kottayam = next(d for d in res.data if d["slug"] == "kottayam")
    assert kottayam["shop_count"] == 1
