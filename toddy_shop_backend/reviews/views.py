from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.throttling import ScopedRateThrottle

from shops.models import Shop

from .models import Review
from .serializers import ReviewSerializer


class ShopReviewListCreateView(generics.ListCreateAPIView):
    """Approved reviews for a shop. Anyone may submit one; it stays pending until approved."""

    serializer_class = ReviewSerializer
    throttle_scope = "review_submit"

    def get_throttles(self):
        return [ScopedRateThrottle()] if self.request.method == "POST" else []

    def get_shop(self):
        return get_object_or_404(Shop, slug=self.kwargs["slug"], is_published=True)

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):  # schema generation has no URL kwargs
            return Review.objects.none()
        return Review.objects.filter(shop=self.get_shop(), status=Review.Status.APPROVED)

    def perform_create(self, serializer):
        serializer.save(shop=self.get_shop(), status=Review.Status.PENDING)
