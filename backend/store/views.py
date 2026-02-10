import stripe
from django.conf import settings
from django.db.models import Avg, Count, Max, Min, Q
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django_filters import rest_framework as filters
from rest_framework import mixins, permissions, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.filters import SearchFilter
from rest_framework.response import Response

from . import subscriptions as subs
from .models import Category, NewsletterSubscriber, Order, Product, Review, Subscription, WishlistItem
from .serializers import (
    CategorySerializer, CheckoutSerializer, NewsletterSerializer, OrderSerializer,
    ProductDetailSerializer, ProductSerializer, ReviewSerializer, SubscriptionSerializer, WishlistAddSerializer,
)
from .services import create_order, mark_paid, start_payment


class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.method in permissions.SAFE_METHODS or bool(request.user and request.user.is_staff)


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = "slug"
    pagination_class = None
    queryset = Category.objects.annotate(product_count=Count("products", filter=Q(products__is_active=True)))


def _csv(value):
    return [v.strip() for v in value.split(",") if v.strip()]


def _split_origins(origin):
    """'Brazil / Colombia' -> ['Brazil', 'Colombia']"""
    return [o.strip() for o in origin.split("/") if o.strip()]


class ProductFilter(filters.FilterSet):
    """All multi-value filters take comma-separated values and match any of them."""

    category = filters.CharFilter(method="filter_category")
    origin = filters.CharFilter(method="filter_origin")
    process = filters.CharFilter(method="filter_process")
    roast = filters.CharFilter(method="filter_roast")
    min_price = filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = filters.NumberFilter(field_name="price", lookup_expr="lte")
    in_stock = filters.BooleanFilter(method="filter_in_stock")

    class Meta:
        model = Product
        fields = ["category", "origin", "process", "roast", "is_featured", "min_price", "max_price", "in_stock"]

    def filter_category(self, qs, name, value):
        return qs.filter(category__slug__in=_csv(value))

    def filter_origin(self, qs, name, value):
        q = Q()
        for o in _csv(value):
            q |= Q(origin__icontains=o)
        return qs.filter(q)

    def filter_process(self, qs, name, value):
        q = Q()
        for p in _csv(value):
            q |= Q(process__iexact=p)
        return qs.filter(q)

    def filter_roast(self, qs, name, value):
        levels = [int(v) for v in _csv(value) if v.isdigit()]
        return qs.filter(roast_level__in=levels)

    def filter_in_stock(self, qs, name, value):
        return qs.filter(stock__gt=0) if value else qs
