from django.contrib import admin

from .models import Address


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ["user", "label", "full_name", "city", "country", "is_default"]
    search_fields = ["user__username", "full_name", "city"]
