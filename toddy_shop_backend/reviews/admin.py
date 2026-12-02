from django.contrib import admin

from . import services
from .models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ["shop", "reviewer_name", "rating", "status", "created_at"]
    list_filter = ["status", "rating", "shop__district"]
    search_fields = ["reviewer_name", "body", "shop__name"]
    readonly_fields = ["shop", "reviewer_name", "rating", "body", "created_at"]
    fields = ["status", "shop", "reviewer_name", "rating", "body", "created_at"]
    actions = ["approve", "reject"]

    def has_add_permission(self, request):
        return False

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        services.refresh_shop_rating(obj.shop_id)

    def delete_model(self, request, obj):
        super().delete_model(request, obj)
        services.refresh_shop_rating(obj.shop_id)

    def delete_queryset(self, request, queryset):
        shop_ids = set(queryset.values_list("shop_id", flat=True))
        super().delete_queryset(request, queryset)
        for shop_id in shop_ids:
            services.refresh_shop_rating(shop_id)

    @admin.action(description="Approve selected reviews")
    def approve(self, request, queryset):
        self._set_status(request, queryset, Review.Status.APPROVED)

    @admin.action(description="Reject selected reviews")
    def reject(self, request, queryset):
        self._set_status(request, queryset, Review.Status.REJECTED)

    def _set_status(self, request, queryset, status):
        updated = services.set_review_status(queryset, status)
        self.message_user(request, f"{updated} review(s) marked {status}.")
