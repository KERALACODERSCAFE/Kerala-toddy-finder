from django.db.models import Count, Q
from rest_framework import generics
from rest_framework.pagination import PageNumberPagination

from .filters import ShopFilter
from .models import District, Shop
from .serializers import DistrictSerializer, ShopDetailSerializer, ShopListSerializer


class DistrictListView(generics.ListAPIView):
    """All 14 districts with the number of published shops in each."""

    serializer_class = DistrictSerializer
    pagination_class = None
    queryset = District.objects.annotate(shop_count=Count("shops", filter=Q(shops__is_published=True)))


def published_shops():
    return (
        Shop.objects.filter(is_published=True).select_related("district").prefetch_related("opening_hours", "photos")
    )


class ShopPagination(PageNumberPagination):
    page_size_query_param = "page_size"
    max_page_size = 100


class ShopListView(generics.ListAPIView):
    """Published shops. Filter by district, search by name or place, order by rating or name."""

    serializer_class = ShopListSerializer
    pagination_class = ShopPagination
    filterset_class = ShopFilter
    search_fields = ["name", "tagline", "address"]
    ordering_fields = ["rating_avg", "review_count", "name"]
    ordering = ["-rating_avg", "name"]

    def get_queryset(self):
        return published_shops()


class ShopDetailView(generics.RetrieveAPIView):
    """A published shop with its photos, opening hours and menu."""

    serializer_class = ShopDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return published_shops().prefetch_related("menu_items")
