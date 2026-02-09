from django.contrib import admin

from .models import Category, NewsletterSubscriber, Order, OrderItem, Product, Review, Subscription, WishlistItem


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    prepopulated_fields = {"slug": ["name"]}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "category", "price", "stock", "is_featured", "is_active"]
    list_editable = ["price", "stock", "is_featured", "is_active"]
    list_filter = ["category", "is_featured", "is_active"]
    search_fields = ["name", "description"]
    prepopulated_fields = {"slug": ["name"]}


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ["product", "product_name", "unit_price", "quantity"]


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "status", "total", "created_at"]
    list_filter = ["status"]
    list_editable = ["status"]
    inlines = [OrderItemInline]


admin.site.register(Review)
admin.site.register(NewsletterSubscriber)


@admin.register(WishlistItem)
class WishlistItemAdmin(admin.ModelAdmin):
    list_display = ["user", "product", "created_at"]
admin.site.site_header = "Ember & Oak admin"



@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "product", "quantity", "interval_weeks", "grind", "status", "next_delivery"]
    list_filter = ["status", "interval_weeks", "grind"]
    search_fields = ["user__username", "user__email", "product__name"]
    readonly_fields = ["stripe_session_id", "stripe_subscription_id", "created_at", "cancelled_at"]
