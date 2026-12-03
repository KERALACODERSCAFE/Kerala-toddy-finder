import pytest

from shops.models import District, Shop


@pytest.fixture
def district(db):
    return District.objects.get(slug="kottayam")


@pytest.fixture
def shop(district):
    return Shop.objects.create(
        slug="mullapanthal",
        name="Mullapanthal",
        district=district,
        address="Vaikom Road, Kottayam",
        is_published=True,
    )
