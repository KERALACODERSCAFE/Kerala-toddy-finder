from django.utils import timezone
from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from .models import Amenity, District, MenuItem, OpeningHours, Shop, ShopPhoto


class DistrictSerializer(serializers.ModelSerializer):
    shop_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = District
        fields = ["slug", "name", "shop_count"]


class DistrictRefSerializer(serializers.ModelSerializer):
    class Meta:
        model = District
        fields = ["slug", "name"]


class AmenitySerializer(serializers.Serializer):
    code = serializers.CharField()
    label = serializers.CharField()


class PhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShopPhoto
        fields = ["image", "alt_text", "is_cover"]


class ShopListSerializer(serializers.ModelSerializer):
    district = DistrictRefSerializer()
    amenities = serializers.SerializerMethodField()
    cover_photo = serializers.SerializerMethodField()
    is_open_now = serializers.SerializerMethodField()

    class Meta:
        model = Shop
        fields = [
            "slug",
            "name",
            "tagline",
            "district",
            "address",
            "latitude",
            "longitude",
            "amenities",
            "is_hygiene_verified",
            "rating_avg",
            "review_count",
            "is_open_now",
            "cover_photo",
        ]

    @extend_schema_field(AmenitySerializer(many=True))
    def get_amenities(self, shop):
        labels = dict(Amenity.choices)
        return [{"code": code, "label": labels[code]} for code in shop.amenities if code in labels]

    @extend_schema_field(PhotoSerializer(allow_null=True))
    def get_cover_photo(self, shop):
        # photos is prefetched in cover-first order, so the first one is the cover if any.
        photos = list(shop.photos.all())
        return PhotoSerializer(photos[0], context=self.context).data if photos else None

    def get_is_open_now(self, shop) -> bool:
        return shop.is_open_at(timezone.now())


class OpeningHoursSerializer(serializers.ModelSerializer):
    weekday_label = serializers.CharField(source="get_weekday_display")

    class Meta:
        model = OpeningHours
        fields = ["weekday", "weekday_label", "opens_at", "closes_at"]


class MenuItemSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source="get_category_display")

    class Meta:
        model = MenuItem
        fields = ["category", "category_label", "name", "description", "price", "is_available"]


class ShopDetailSerializer(ShopListSerializer):
    photos = PhotoSerializer(many=True)
    opening_hours = OpeningHoursSerializer(many=True)
    menu = MenuItemSerializer(many=True, source="menu_items")

    class Meta(ShopListSerializer.Meta):
        fields = [
            *ShopListSerializer.Meta.fields,
            "description",
            "phone",
            "established_year",
            "photos",
            "opening_hours",
            "menu",
        ]
