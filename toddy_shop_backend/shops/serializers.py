from rest_framework import serializers

from .models import District


class DistrictSerializer(serializers.ModelSerializer):
    shop_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = District
        fields = ["slug", "name", "shop_count"]
