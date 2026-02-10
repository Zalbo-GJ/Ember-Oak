from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register("categories", views.CategoryViewSet, basename="category")
router.register("products", views.ProductViewSet, basename="product")
router.register("orders", views.OrderViewSet, basename="order")
router.register("wishlist", views.WishlistViewSet, basename="wishlist")
router.register("subscriptions", views.SubscriptionViewSet, basename="subscription")

urlpatterns = [
    path("config/", views.config_view),
    path("newsletter/", views.newsletter_view),
    path("webhooks/stripe/", views.stripe_webhook),
] + router.urls
