from django.urls import path

from . import views

urlpatterns = [
    path("shops/<slug:slug>/reviews/", views.ShopReviewListCreateView.as_view(), name="shop-reviews"),
]
