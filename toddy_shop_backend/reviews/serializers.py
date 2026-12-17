from rest_framework import serializers

from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ["id", "reviewer_name", "rating", "body", "status", "created_at"]
        read_only_fields = ["id", "status", "created_at"]
