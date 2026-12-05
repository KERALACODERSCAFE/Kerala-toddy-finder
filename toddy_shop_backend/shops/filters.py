import django_filters

from .models import Shop


class ShopFilter(django_filters.FilterSet):
    district = django_filters.CharFilter(field_name="district__slug")
    hygiene_verified = django_filters.BooleanFilter(field_name="is_hygiene_verified")

    class Meta:
        model = Shop
        fields = ["district", "hygiene_verified"]
