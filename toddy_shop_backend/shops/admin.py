from django import forms
from django.contrib import admin

from .models import Amenity, District, MenuItem, OpeningHours, Shop, ShopPhoto


@admin.register(District)
class DistrictAdmin(admin.ModelAdmin):
    list_display = ["name", "slug"]
    readonly_fields = ["name", "slug"]

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


class ShopAdminForm(forms.ModelForm):
    amenities = forms.MultipleChoiceField(
        choices=Amenity.choices,
        required=False,
        widget=forms.CheckboxSelectMultiple,
    )

    class Meta:
        model = Shop
        fields = "__all__"


class MenuItemInline(admin.TabularInline):
    model = MenuItem
    extra = 1
    fields = ["category", "name", "description", "price", "is_available", "sort_order"]


class OpeningHoursInline(admin.TabularInline):
    model = OpeningHours
    extra = 1


class ShopPhotoInline(admin.TabularInline):
    model = ShopPhoto
    extra = 1
    fields = ["image", "alt_text", "is_cover", "sort_order"]


@admin.register(Shop)
class ShopAdmin(admin.ModelAdmin):
    form = ShopAdminForm
    inlines = [OpeningHoursInline, ShopPhotoInline, MenuItemInline]
    list_display = ["name", "district", "is_published", "is_hygiene_verified", "rating_avg", "review_count"]
    list_filter = ["is_published", "is_hygiene_verified", "district"]
    list_editable = ["is_published"]
    search_fields = ["name", "address"]
    prepopulated_fields = {"slug": ["name"]}
    readonly_fields = ["rating_avg", "review_count", "created_at", "updated_at"]
    fieldsets = [
        (None, {"fields": ["name", "slug", "tagline", "description", "established_year"]}),
        ("Location & contact", {"fields": ["district", "address", "latitude", "longitude", "phone"]}),
        ("Listing", {"fields": ["amenities", "is_hygiene_verified", "is_published"]}),
        ("Ratings (from approved reviews)", {"fields": ["rating_avg", "review_count"]}),
        ("Timestamps", {"fields": ["created_at", "updated_at"], "classes": ["collapse"]}),
    ]
