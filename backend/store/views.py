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


class ProductViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = "slug"
    filterset_class = ProductFilter
    search_fields = ["name", "tagline", "description", "origin", "tasting_notes"]
    ordering_fields = ["price", "created_at", "name", "average_rating"]

    def get_queryset(self):
        qs = Product.objects.select_related("category").annotate(
            average_rating=Avg("reviews__rating"), review_count=Count("reviews")
        ).order_by("-created_at", "-id")  # explicit: Meta.ordering is dropped on GROUP BY
        if not self.request.user.is_staff:
            qs = qs.filter(is_active=True)
        return qs

    def get_serializer_class(self):
        return ProductDetailSerializer if self.action == "retrieve" else ProductSerializer

    @action(detail=False, methods=["get"], pagination_class=None)
    def facets(self, request):
        """
        Option counts for each filter. Each facet is counted with every *other*
        active filter applied, so counts show what you would get by toggling it.
        """
        base = self.filter_queryset_by(request.query_params, exclude=None, search_only=True)

        def scoped(exclude):
            return self.filter_queryset_by(request.query_params, exclude=exclude)

        categories = (
            scoped("category").values("category__slug", "category__name")
            .annotate(count=Count("id", distinct=True)).order_by("category__name")
        )
        origins: dict[str, int] = {}
        for origin in scoped("origin").exclude(origin="").values_list("origin", flat=True):
            for o in _split_origins(origin):
                origins[o] = origins.get(o, 0) + 1
        processes = (
            scoped("process").exclude(process="").values("process")
            .annotate(count=Count("id", distinct=True)).order_by("process")
        )
        roasts = (
            scoped("roast").exclude(roast_level=None).values("roast_level")
            .annotate(count=Count("id", distinct=True)).order_by("roast_level")
        )
        prices = base.aggregate(min=Min("price"), max=Max("price"))
        return Response({
            "categories": [{"value": c["category__slug"], "label": c["category__name"], "count": c["count"]} for c in categories],
            "origins": [{"value": k, "label": k, "count": v} for k, v in sorted(origins.items())],
            "processes": [{"value": p["process"], "label": p["process"], "count": p["count"]} for p in processes],
            "roasts": [{"value": str(r["roast_level"]), "label": str(r["roast_level"]), "count": r["count"]} for r in roasts],
            "price": {"min": prices["min"] or 0, "max": prices["max"] or 0},
            "in_stock": scoped("in_stock").filter(stock__gt=0).count(),
        })

    def filter_queryset_by(self, params, exclude=None, search_only=False):
        qs = SearchFilter().filter_queryset(self.request, self.get_queryset(), self)
        if search_only:
            return qs
        data = params.copy()
        data.pop(exclude, None)
        return ProductFilter(data=data, queryset=qs, request=self.request).qs.distinct()

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def reviews(self, request, slug=None):
        product = self.get_object()
        serializer = ReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review, _ = Review.objects.update_or_create(
            product=product, user=request.user, defaults=serializer.validated_data
        )
        return Response(ReviewSerializer(review).data, status=status.HTTP_201_CREATED)
