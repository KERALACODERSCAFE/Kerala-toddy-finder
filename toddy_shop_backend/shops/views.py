from django.db.models import Count, Q
from rest_framework import generics

from .models import District
from .serializers import DistrictSerializer


class DistrictListView(generics.ListAPIView):
    """All 14 districts with the number of published shops in each."""

    serializer_class = DistrictSerializer
    pagination_class = None
    queryset = District.objects.annotate(shop_count=Count("shops", filter=Q(shops__is_published=True)))
