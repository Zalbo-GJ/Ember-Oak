from rest_framework import serializers

from .models import Category, NewsletterSubscriber, Order, OrderItem, Product, Review, Subscription


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description", "product_count"]


class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = Review
        fields = ["id", "username", "rating", "comment", "created_at"]
        read_only_fields = ["id", "username", "created_at"]

    def validate_rating(self, value):
        if not 1 <= value <= 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source="category", write_only=True
    )
    average_rating = serializers.FloatField(read_only=True)
    review_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "tagline", "description", "price", "stock",
            "image", "origin", "tasting_notes", "roast_level", "process", "altitude",
            "producer", "weight", "is_featured", "is_active",
            "category", "category_id", "average_rating", "review_count", "created_at",
        ]


class ProductDetailSerializer(ProductSerializer):
    reviews = ReviewSerializer(many=True, read_only=True)

    class Meta(ProductSerializer.Meta):
        fields = ProductSerializer.Meta.fields + ["reviews"]


class OrderItemSerializer(serializers.ModelSerializer):
    line_total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    product_slug = serializers.CharField(source="product.slug", read_only=True, default=None)

    class Meta:
        model = OrderItem
        fields = ["id", "product", "product_slug", "product_name", "unit_price", "quantity", "line_total"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Order
        fields = [
            "id", "status", "status_display", "full_name", "address", "city",
            "postal_code", "country", "subtotal", "shipping", "total", "items", "created_at", "subscription",
        ]


class CheckoutItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, max_value=20)


class CheckoutSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=120)
    address = serializers.CharField(max_length=255)
    city = serializers.CharField(max_length=80)
    postal_code = serializers.CharField(max_length=20)
    country = serializers.CharField(max_length=80)
    items = CheckoutItemSerializer(many=True, allow_empty=False)


class NewsletterSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsletterSubscriber
        fields = ["email"]
        extra_kwargs = {"email": {"validators": []}}


class WishlistAddSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(required=False)
    product_ids = serializers.ListField(child=serializers.IntegerField(), required=False, max_length=100)

    def validate(self, attrs):
        ids = set(attrs.get("product_ids") or []) | ({attrs["product_id"]} if "product_id" in attrs else set())
        if not ids:
            raise serializers.ValidationError("Send product_id or product_ids.")
        products = list(Product.objects.filter(id__in=ids, is_active=True))
        if "product_id" in attrs and not products:
            raise serializers.ValidationError({"product_id": ["Unknown product."]})
        return {"products": products}


class SubscriptionProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ["id", "name", "slug", "image", "price", "origin", "tasting_notes", "roast_level", "stock"]


class SubscriptionSerializer(serializers.ModelSerializer):
    product = SubscriptionProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.filter(is_active=True), source="product", write_only=True, required=False
    )
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    grind_display = serializers.CharField(source="get_grind_display", read_only=True)
    unit_price = serializers.DecimalField(max_digits=8, decimal_places=2, read_only=True)
    price_per_delivery = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    savings_per_delivery = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    deliveries = serializers.SerializerMethodField()

    class Meta:
        model = Subscription
        fields = [
            "id", "product", "product_id", "quantity", "interval_weeks", "grind", "grind_display",
            "status", "status_display", "next_delivery", "unit_price", "price_per_delivery",
            "savings_per_delivery", "deliveries", "full_name", "address", "city", "postal_code",
            "country", "created_at",
        ]
        read_only_fields = ["status", "next_delivery", "created_at"]

    def get_deliveries(self, obj):
        return obj.orders.count()

    def validate_product_id(self, product):
        from .subscriptions import is_subscribable
        if not is_subscribable(product):
            raise serializers.ValidationError("Only coffee can be delivered on a subscription.")
        return product

    def validate_quantity(self, value):
        if not 1 <= value <= Subscription.MAX_QUANTITY:
            raise serializers.ValidationError(f"Choose between 1 and {Subscription.MAX_QUANTITY} bags.")
        return value

    def validate_interval_weeks(self, value):
        if value not in Subscription.INTERVALS:
            raise serializers.ValidationError("Choose a delivery every 1, 2 or 4 weeks.")
        return value

    def validate(self, attrs):
        if self.instance is None:
            missing = [f for f in ("product", "full_name", "address", "city", "postal_code", "country") if not attrs.get(f)]
            if missing:
                raise serializers.ValidationError({("product_id" if f == "product" else f): ["This field is required."] for f in missing})
        return attrs
