from datetime import time
from decimal import Decimal

import pytest
from rest_framework.test import APIClient

from shops.models import District, MenuItem, OpeningHours, Shop, ShopPhoto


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


def test_shop_list_query_count_does_not_grow_with_shops(api, district, django_assert_max_num_queries):
    for i in range(10):
        s = make_shop(district, f"shop-{i}")
        ShopPhoto.objects.create(shop=s, image=f"shops/{i}.jpg", is_cover=True)
        OpeningHours.objects.create(shop=s, weekday=0, opens_at=time(10), closes_at=time(22))

    with django_assert_max_num_queries(5):
        api.get("/api/v1/shops/")


def test_shop_detail_includes_menu_hours_and_photos(api, shop):
    MenuItem.objects.create(shop=shop, category="toddy", name="Sweet toddy", price=Decimal("60"))
    OpeningHours.objects.create(shop=shop, weekday=6, opens_at=time(9), closes_at=time(22))
    ShopPhoto.objects.create(shop=shop, image="shops/b.jpg")

    res = api.get("/api/v1/shops/mullapanthal/")

    assert res.status_code == 200
    assert res.data["menu"] == [
        {
            "category": "toddy",
            "category_label": "Toddy",
            "name": "Sweet toddy",
            "description": "",
            "price": "60.00",
            "is_available": True,
        }
    ]
    assert res.data["opening_hours"] == [
        {"weekday": 6, "weekday_label": "Sunday", "opens_at": "09:00:00", "closes_at": "22:00:00"}
    ]
    assert len(res.data["photos"]) == 1


def test_shop_detail_404_for_unpublished(api, district):
    make_shop(district, "draft", is_published=False)

    assert api.get("/api/v1/shops/draft/").status_code == 404


def test_shop_list_page_size_is_capped_at_100(api, district):
    for i in range(3):
        make_shop(district, f"s-{i}")

    assert len(api.get("/api/v1/shops/", {"page_size": 2}).data["results"]) == 2
    assert len(api.get("/api/v1/shops/", {"page_size": 1000}).data["results"]) == 3
