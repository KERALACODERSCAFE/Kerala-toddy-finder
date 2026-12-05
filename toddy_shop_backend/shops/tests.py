from decimal import Decimal

import pytest
from rest_framework.test import APIClient

from shops.models import District, Shop, ShopPhoto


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


def make_shop(district, slug, **kwargs):
    defaults = {"name": slug.title(), "address": "x", "is_published": True}
    return Shop.objects.create(slug=slug, district=district, **{**defaults, **kwargs})


def test_shop_list_hides_unpublished_shops(api, shop, district):
    make_shop(district, "draft", is_published=False)

    res = api.get("/api/v1/shops/")

    assert res.status_code == 200
    assert [s["slug"] for s in res.data["results"]] == ["mullapanthal"]


def test_shop_list_filters_by_district(api, shop):
    make_shop(District.objects.get(slug="alappuzha"), "kainakary")

    res = api.get("/api/v1/shops/", {"district": "alappuzha"})

    assert [s["slug"] for s in res.data["results"]] == ["kainakary"]


def test_shop_list_searches_name_and_address(api, shop, district):
    make_shop(district, "other", address="Kumarakom")

    assert [s["slug"] for s in api.get("/api/v1/shops/", {"search": "vaikom"}).data["results"]] == ["mullapanthal"]
    assert [s["slug"] for s in api.get("/api/v1/shops/", {"search": "kumarakom"}).data["results"]] == ["other"]


def test_shop_list_orders_by_rating_by_default(api, district):
    make_shop(district, "low", rating_avg=Decimal("3.00"))
    make_shop(district, "high", rating_avg=Decimal("4.80"))

    res = api.get("/api/v1/shops/")

    assert [s["slug"] for s in res.data["results"]] == ["high", "low"]


def test_shop_list_item_shape(api, shop):
    shop.amenities = ["parking", "upi"]
    shop.save()
    ShopPhoto.objects.create(shop=shop, image="shops/a.jpg", is_cover=True, alt_text="Front")

    item = api.get("/api/v1/shops/").data["results"][0]

    assert item["district"] == {"slug": "kottayam", "name": "Kottayam"}
    assert item["amenities"] == [{"code": "parking", "label": "Parking"}, {"code": "upi", "label": "UPI accepted"}]
    assert item["cover_photo"]["alt_text"] == "Front"
    assert item["cover_photo"]["image"].endswith("/media/shops/a.jpg")
    assert item["is_open_now"] is False
